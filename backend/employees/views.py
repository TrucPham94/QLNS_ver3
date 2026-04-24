from rest_framework import viewsets, filters
from rest_framework.permissions import AllowAny
from rest_framework.decorators import action
from rest_framework.response import Response

from .resignation_serializers import ResignationSerializer

from .models import Employee, ResignationRequest, ContractHistory, TransferHistory, EmployeeDocument, EmployeeAchievement, EmployeeDiscipline
from .serializers import EmployeeSerializer, ContractHistorySerializer, TransferHistorySerializer, EmployeeDocumentSerializer, EmployeeAchievementSerializer, EmployeeDisciplineSerializer

class EmployeeViewSet(viewsets.ModelViewSet):
    queryset = Employee.objects.select_related(
        'branch', 'department', 'position', 'contract_type', 'work_group'
    ).all()
    serializer_class = EmployeeSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['full_name', 'phone', 'email', 'cccd']
    ordering_fields = ['created_at', 'full_name']

    @action(detail=False, methods=['get'])
    def statistics(self, request):
        return Response({
            'total': Employee.objects.count(),
            'active': Employee.objects.filter(status='active').count(),
            'probation': Employee.objects.filter(status='probation').count(),
            'resigned': Employee.objects.filter(status='resigned').count(),
            'terminated': Employee.objects.filter(status='terminated').count(),
        })



class ResignationViewSet(viewsets.ModelViewSet):
    queryset = ResignationRequest.objects.select_related(
        'employee__contract_type', 'employee__position', 'employee__branch'
    ).all()
    serializer_class = ResignationSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['employee__full_name', 'employee__employee_code']
    ordering_fields = ['created_at', 'submitted_date']

    @action(detail=True, methods=['post'])
    def update_status(self, request, pk=None):
        resignation = self.get_object()
        new_status = request.data.get('status')
        note_field = request.data.get('note_field')
        note_value = request.data.get('note_value', '')

        resignation.status = new_status
        if note_field and note_value:
            setattr(resignation, note_field, note_value)

        # Nếu completed thì cập nhật trạng thái nhân viên
        if new_status == 'completed':
            employee = resignation.employee
            employee.status = 'resigned'
            if request.data.get('actual_last_date'):
                resignation.actual_last_date = request.data.get('actual_last_date')
            employee.save()

        resignation.save()
        return Response({'message': 'Cập nhật thành công!', 'status': new_status})

    @action(detail=False, methods=['get'])
    def statistics(self, request):
        return Response({
            'total': ResignationRequest.objects.count(),
            'pending': ResignationRequest.objects.filter(status='pending').count(),
            'in_progress': ResignationRequest.objects.filter(
                status__in=['manager_approved', 'hr_approved', 'checklist', 'director_approved']
            ).count(),
            'completed': ResignationRequest.objects.filter(status='completed').count(),
            'rejected': ResignationRequest.objects.filter(status='rejected').count(),
        })




class ContractHistoryViewSet(viewsets.ModelViewSet):
    queryset = ContractHistory.objects.select_related(
        'employee', 'old_contract_type', 'new_contract_type'
    ).all()
    serializer_class = ContractHistorySerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = super().get_queryset()
        employee_id = self.request.query_params.get('employee')
        if employee_id:
            queryset = queryset.filter(employee_id=employee_id)
        return queryset


    @action(detail=False, methods=['post'])
    def evaluate(self, request):
        employee_id = request.data.get('employee_id')
        result = request.data.get('result')
        new_contract_type_id = request.data.get('new_contract_type_id')
        new_start_date = request.data.get('new_start_date')
        note = request.data.get('note', '')

        try:
            employee = Employee.objects.get(id=employee_id)

            ContractHistory.objects.create(
                employee=employee,
                old_contract_type=employee.contract_type,
                new_contract_type_id=new_contract_type_id if result == 'renewed' else None,
                old_start_date=employee.start_date,
                new_start_date=new_start_date if result == 'renewed' else None,
                result=result,
                note=note,
            )

            if result == 'renewed':
                from master_data.models import ContractType
                from insurance.models import InsuranceProfile, InsuranceHistory
                
                employee.contract_type_id = new_contract_type_id
                employee.start_date = new_start_date
                employee.save()

                # Kiểm tra HĐ mới có BH không
                new_contract = ContractType.objects.get(id=new_contract_type_id)
                if new_contract.has_insurance:
                    # Tạo hồ sơ BH nếu chưa có
                    profile, created = InsuranceProfile.objects.get_or_create(
                        employee=employee,
                        defaults={'status': 'pending'}
                    )
                    if created:
                        InsuranceHistory.objects.create(
                            profile=profile,
                            action='created',
                            note=f'Tự động tạo khi chuyển sang {new_contract.name}',
                        )
            else:
                ResignationRequest.objects.create(
                    employee=employee,
                    resignation_type='contract_end',
                    submitted_date=new_start_date,
                    expected_last_date=new_start_date,
                    reason='Không gia hạn hợp đồng sau đánh giá',
                    status='pending',
                    note=note,
                )

            return Response({'message': 'Cập nhật thành công!'})
        except Employee.DoesNotExist:
            return Response({'error': 'Không tìm thấy nhân viên!'}, status=400)


class TransferHistoryViewSet(viewsets.ModelViewSet):
    queryset = TransferHistory.objects.select_related(
        'employee',
        'old_position', 'old_department', 'old_branch',
        'new_position', 'new_department', 'new_branch',
    ).all()
    serializer_class = TransferHistorySerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = super().get_queryset()
        employee_id = self.request.query_params.get('employee')
        if employee_id:
            queryset = queryset.filter(employee_id=employee_id)
        return queryset

    @action(detail=False, methods=['post'])
    def transfer(self, request):
        employee_id = request.data.get('employee_id')
        new_position_id = request.data.get('new_position_id')
        new_department_id = request.data.get('new_department_id')
        new_branch_id = request.data.get('new_branch_id')
        effective_date = request.data.get('effective_date')
        decision_number = request.data.get('decision_number', '')
        reason = request.data.get('reason', '')
        note = request.data.get('note', '')

        try:
            employee = Employee.objects.get(id=employee_id)

            TransferHistory.objects.create(
                employee=employee,
                old_position=employee.position,
                old_department=employee.department,
                old_branch=employee.branch,
                new_position_id=new_position_id,
                new_department_id=new_department_id,
                new_branch_id=new_branch_id,
                effective_date=effective_date,
                decision_number=decision_number,
                reason=reason,
                note=note,
            )

            employee.position_id = new_position_id
            employee.department_id = new_department_id
            employee.branch_id = new_branch_id
            employee.save()

            return Response({'message': 'Điều chuyển thành công!'})
        except Employee.DoesNotExist:
            return Response({'error': 'Không tìm thấy nhân viên!'}, status=400)


class EmployeeDocumentViewSet(viewsets.ModelViewSet):
    queryset = EmployeeDocument.objects.select_related('employee').all()
    serializer_class = EmployeeDocumentSerializer
    permission_classes = [AllowAny]

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

    def get_queryset(self):
        queryset = super().get_queryset()
        employee_id = self.request.query_params.get('employee')
        if employee_id:
            queryset = queryset.filter(employee_id=employee_id)
        return queryset

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=201)


class EmployeeAchievementViewSet(viewsets.ModelViewSet):
    queryset = EmployeeAchievement.objects.select_related('employee').all()
    serializer_class = EmployeeAchievementSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = super().get_queryset()
        employee_id = self.request.query_params.get('employee')
        if employee_id:
            queryset = queryset.filter(employee_id=employee_id)
        return queryset


class EmployeeDisciplineViewSet(viewsets.ModelViewSet):
    queryset = EmployeeDiscipline.objects.select_related('employee').all()
    serializer_class = EmployeeDisciplineSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = super().get_queryset()
        employee_id = self.request.query_params.get('employee')
        if employee_id:
            queryset = queryset.filter(employee_id=employee_id)
        return queryset