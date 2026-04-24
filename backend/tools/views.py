from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from .models import ToolCategory, Tool, ToolTransaction
from .serializers import ToolCategorySerializer, ToolSerializer, ToolTransactionSerializer


class ToolCategoryViewSet(viewsets.ModelViewSet):
    queryset = ToolCategory.objects.all()
    serializer_class = ToolCategorySerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['code', 'name']


class ToolViewSet(viewsets.ModelViewSet):
    queryset = Tool.objects.select_related('category').all()
    serializer_class = ToolSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['code', 'name', 'serial_number']

    def get_queryset(self):
        queryset = super().get_queryset()
        status = self.request.query_params.get('status')
        category = self.request.query_params.get('category')
        if status:
            queryset = queryset.filter(status=status)
        if category:
            queryset = queryset.filter(category_id=category)
        return queryset

    @action(detail=False, methods=['get'])
    def statistics(self, request):
        return Response({
            'total': Tool.objects.count(),
            'in_stock': Tool.objects.filter(status='in_stock').count(),
            'in_use': Tool.objects.filter(status='in_use').count(),
            'returned': Tool.objects.filter(status='returned').count(),
            'disposed': Tool.objects.filter(status='disposed').count(),
        })

    @action(detail=True, methods=['post'])
    def export_tool(self, request, pk=None):
        tool = self.get_object()
        if tool.status != 'in_stock':
            return Response({'error': 'CCDC không có trong kho!'}, status=400)

        employee_id = request.data.get('employee')
        department_id = request.data.get('department')
        date = request.data.get('date')
        note = request.data.get('note', '')
        condition_after = request.data.get('condition_after', tool.condition)

        ToolTransaction.objects.create(
            tool=tool,
            transaction_type='export',
            employee_id=employee_id,
            department_id=department_id,
            date=date,
            condition_before=tool.condition,
            condition_after=condition_after,
            note=note,
        )
        tool.status = 'in_use'
        tool.condition = condition_after
        tool.save()
        return Response({'message': 'Cấp phát thành công!'})

    @action(detail=True, methods=['post'])
    def return_tool(self, request, pk=None):
        tool = self.get_object()
        if tool.status != 'in_use':
            return Response({'error': 'CCDC không đang được sử dụng!'}, status=400)

        date = request.data.get('date')
        note = request.data.get('note', '')
        condition_after = request.data.get('condition_after', tool.condition)

        ToolTransaction.objects.create(
            tool=tool,
            transaction_type='return',
            date=date,
            condition_before=tool.condition,
            condition_after=condition_after,
            note=note,
        )
        tool.status = 'in_stock'
        tool.condition = condition_after
        tool.save()
        return Response({'message': 'Thu hồi thành công!'})

    @action(detail=True, methods=['post'])
    def dispose_tool(self, request, pk=None):
        tool = self.get_object()
        date = request.data.get('date')
        note = request.data.get('note', '')

        ToolTransaction.objects.create(
            tool=tool,
            transaction_type='dispose',
            date=date,
            condition_before=tool.condition,
            condition_after='broken',
            note=note,
        )
        tool.status = 'disposed'
        tool.save()
        return Response({'message': 'Thanh lý thành công!'})


class ToolTransactionViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = ToolTransaction.objects.select_related(
        'tool', 'employee', 'department'
    ).all()
    serializer_class = ToolTransactionSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = super().get_queryset()
        tool_id = self.request.query_params.get('tool')
        if tool_id:
            queryset = queryset.filter(tool_id=tool_id)
        return queryset