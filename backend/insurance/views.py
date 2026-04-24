from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django.utils import timezone
from .models import InsuranceProfile, InsuranceHistory, InsuranceSalaryHistory
from .serializers import InsuranceProfileSerializer

class InsuranceProfileViewSet(viewsets.ModelViewSet):
    queryset = InsuranceProfile.objects.select_related('employee__contract_type').all()
    serializer_class = InsuranceProfileSerializer
    permission_classes = [AllowAny]
    filter_backends = [filters.SearchFilter]
    search_fields = ['employee__full_name', 'employee__employee_code', 'bhxh_number']

    def get_queryset(self):
        queryset = super().get_queryset()
        status = self.request.query_params.get('status')
        if status:
            queryset = queryset.filter(status=status)
        return queryset

    @action(detail=True, methods=['post'])
    def activate(self, request, pk=None):
        profile = self.get_object()
        start_date = request.data.get('start_date')
        salary_base = request.data.get('salary_base', 0)
        bhxh_number = request.data.get('bhxh_number', '')
        bhyt_number = request.data.get('bhyt_number', '')
        bhyt_expiry = request.data.get('bhyt_expiry')
        hospital = request.data.get('hospital', '')
        note = request.data.get('note', '')

        profile.status = 'active'
        profile.start_date = start_date
        profile.salary_base = salary_base
        profile.bhxh_number = bhxh_number
        profile.bhyt_number = bhyt_number
        profile.bhyt_expiry = bhyt_expiry
        profile.hospital = hospital
        profile.note = note
        profile.save()

        # Lưu lịch sử mức đóng đầu tiên
        if salary_base:
            InsuranceSalaryHistory.objects.create(
                profile=profile,
                salary_base=salary_base,
                effective_date=start_date,
                note='Mức đóng ban đầu khi báo tăng BH',
            )

        InsuranceHistory.objects.create(
            profile=profile,
            action='activated',
            note=note,
        )
        return Response({'message': 'Đã báo tăng bảo hiểm thành công!'})

    @action(detail=True, methods=['post'])
    def pause(self, request, pk=None):
        profile = self.get_object()
        note = request.data.get('note', '')
        profile.status = 'paused'
        profile.save()
        InsuranceHistory.objects.create(profile=profile, action='paused', note=note)
        return Response({'message': 'Đã tạm dừng bảo hiểm!'})

    @action(detail=True, methods=['post'])
    def stop(self, request, pk=None):
        profile = self.get_object()
        note = request.data.get('note', '')
        profile.status = 'stopped'
        profile.save()
        InsuranceHistory.objects.create(profile=profile, action='stopped', note=note)
        return Response({'message': 'Đã dừng đóng bảo hiểm!'})

    @action(detail=True, methods=['post'])
    def update_info(self, request, pk=None):
        profile = self.get_object()
        old_salary = profile.salary_base
        new_salary = request.data.get('salary_base')
        effective_date = request.data.get('effective_date')
        note = request.data.get('note', '')

        for field in ['bhxh_number', 'bhyt_number', 'bhyt_expiry', 'hospital', 'salary_base']:
            if field in request.data:
                setattr(profile, field, request.data[field])
        profile.save()

        # Nếu có thay đổi mức lương → lưu lịch sử
        if new_salary and str(old_salary) != str(new_salary):
            InsuranceSalaryHistory.objects.create(
                profile=profile,
                salary_base=new_salary,
                effective_date=effective_date or timezone.now().date(),
                note=note or f'Tăng mức đóng từ {old_salary:,} → {new_salary:,}',
            )
            InsuranceHistory.objects.create(
                profile=profile,
                action='salary_updated',
                note=f'Mức đóng: {old_salary:,} → {new_salary:,}',
            )
        else:
            InsuranceHistory.objects.create(
                profile=profile,
                action='updated',
                note=note or 'Cập nhật thông tin BH',
            )

        return Response({'message': 'Cập nhật thành công!'})

    @action(detail=False, methods=['get'])
    def statistics(self, request):
        today = timezone.now().date()
        pending = InsuranceProfile.objects.filter(status='pending').count()
        active = InsuranceProfile.objects.filter(status='active').count()
        paused = InsuranceProfile.objects.filter(status='paused').count()
        expiry_warning = InsuranceProfile.objects.filter(
            status='active',
            bhyt_expiry__isnull=False,
            bhyt_expiry__lte=today + timezone.timedelta(days=30),
        ).count()
        return Response({
            'pending': pending,
            'active': active,
            'paused': paused,
            'expiry_warning': expiry_warning,
        })
    

    @action(detail=False, methods=['post'])
    def sync(self, request):
        from employees.models import Employee
        
        # Lấy tất cả NV đang làm với HĐ có has_insurance=True
        employees = Employee.objects.filter(
            status='active',
            contract_type__has_insurance=True
        )
        
        created_count = 0
        for employee in employees:
            profile, created = InsuranceProfile.objects.get_or_create(
                employee=employee,
                defaults={'status': 'pending'}
            )
            if created:
                InsuranceHistory.objects.create(
                    profile=profile,
                    action='created',
                    note='Tạo tự động từ đồng bộ danh sách nhân viên',
                )
                created_count += 1

        return Response({
            'message': f'Đồng bộ thành công! Đã tạo {created_count} hồ sơ BH mới.',
            'created': created_count,
        })