from rest_framework import serializers
from .models import InsuranceProfile, InsuranceHistory, InsuranceSalaryHistory

class InsuranceHistorySerializer(serializers.ModelSerializer):
    action_display = serializers.CharField(source='get_action_display', read_only=True)

    class Meta:
        model = InsuranceHistory
        fields = '__all__'

class InsuranceSalaryHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = InsuranceSalaryHistory
        fields = '__all__'

class InsuranceProfileSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.full_name', read_only=True)
    employee_code = serializers.CharField(source='employee.employee_code', read_only=True)
    employee_position = serializers.CharField(source='employee.position.name', read_only=True)
    employee_department = serializers.CharField(source='employee.department.name', read_only=True)
    employee_branch = serializers.CharField(source='employee.branch.name', read_only=True)
    employee_contract_type = serializers.CharField(source='employee.contract_type.name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    histories = InsuranceHistorySerializer(many=True, read_only=True)
    salary_histories = InsuranceSalaryHistorySerializer(many=True, read_only=True)
    bhyt_expiry_warning = serializers.SerializerMethodField()

    class Meta:
        model = InsuranceProfile
        fields = '__all__'

    def get_bhyt_expiry_warning(self, obj):
        if not obj.bhyt_expiry:
            return False
        from django.utils import timezone
        days_left = (obj.bhyt_expiry - timezone.now().date()).days
        return days_left <= 30