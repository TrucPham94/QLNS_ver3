from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from .models import SupplyCategory, SupplyStock, SupplyImport, SupplyExport
from .serializers import (
    SupplyCategorySerializer, SupplyStockSerializer,
    SupplyImportSerializer, SupplyExportSerializer
)

class SupplyCategoryViewSet(viewsets.ModelViewSet):
    queryset = SupplyCategory.objects.all()
    serializer_class = SupplyCategorySerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['code', 'name']

    @action(detail=False, methods=['get'])
    def low_stock(self, request):
        items = SupplyCategory.objects.filter(is_active=True)
        low = [i for i in items if hasattr(i, 'stock') and i.stock.quantity <= i.min_stock]
        serializer = self.get_serializer(low, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['get'])
    def statistics(self, request):
        total = SupplyCategory.objects.filter(is_active=True).count()
        low_stock = len([
            i for i in SupplyCategory.objects.filter(is_active=True)
            if hasattr(i, 'stock') and i.stock.quantity <= i.min_stock
        ])
        total_import = sum(i.quantity for i in SupplyImport.objects.all())
        total_export = sum(e.quantity for e in SupplyExport.objects.all())
        return Response({
            'total_items': total,
            'low_stock': low_stock,
            'total_import': total_import,
            'total_export': total_export,
        })


class SupplyStockViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = SupplyStock.objects.select_related('item').all()
    serializer_class = SupplyStockSerializer
    permission_classes = [AllowAny]


class SupplyImportViewSet(viewsets.ModelViewSet):
    queryset = SupplyImport.objects.select_related('item').all()
    serializer_class = SupplyImportSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['item__name', 'item__code']

    def get_queryset(self):
        queryset = super().get_queryset()
        item_id = self.request.query_params.get('item')
        if item_id:
            queryset = queryset.filter(item_id=item_id)
        return queryset


class SupplyExportViewSet(viewsets.ModelViewSet):
    queryset = SupplyExport.objects.select_related(
        'item', 'employee', 'department'
    ).all()
    serializer_class = SupplyExportSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['item__name', 'item__code', 'employee__full_name']

    def get_queryset(self):
        queryset = super().get_queryset()
        item_id = self.request.query_params.get('item')
        if item_id:
            queryset = queryset.filter(item_id=item_id)
        return queryset