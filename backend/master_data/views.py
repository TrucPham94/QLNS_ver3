from rest_framework import viewsets
from rest_framework.permissions import AllowAny


from .models import Branch, Department, Position, ContractType, WorkGroup, Holiday
from .serializers import BranchSerializer, DepartmentSerializer, PositionSerializer, ContractTypeSerializer, WorkGroupSerializer, HolidaySerializer

class BranchViewSet(viewsets.ModelViewSet):
    queryset = Branch.objects.filter(is_active=True)
    serializer_class = BranchSerializer
    permission_classes = [AllowAny]  # thêm dòng này

class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.filter(is_active=True).select_related('branch')
    serializer_class = DepartmentSerializer
    permission_classes = [AllowAny]  # thêm dòng này

class PositionViewSet(viewsets.ModelViewSet):
    queryset = Position.objects.filter(is_active=True).select_related('department__branch')
    serializer_class = PositionSerializer
    permission_classes = [AllowAny]  # thêm dòng này



class ContractTypeViewSet(viewsets.ModelViewSet):
    queryset = ContractType.objects.filter(is_active=True)
    serializer_class = ContractTypeSerializer
    permission_classes = [AllowAny]

class WorkGroupViewSet(viewsets.ModelViewSet):
    queryset = WorkGroup.objects.filter(is_active=True)
    serializer_class = WorkGroupSerializer
    permission_classes = [AllowAny]



class HolidayViewSet(viewsets.ModelViewSet):
    queryset = Holiday.objects.all()
    serializer_class = HolidaySerializer
    permission_classes = [AllowAny]