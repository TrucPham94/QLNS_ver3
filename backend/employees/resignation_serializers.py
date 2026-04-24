from rest_framework import serializers
from .models import ResignationRequest

class ResignationSerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.full_name', read_only=True)
    employee_code = serializers.CharField(source='employee.employee_code', read_only=True)
    employee_position = serializers.CharField(source='employee.position.name', read_only=True)
    employee_branch = serializers.CharField(source='employee.branch.name', read_only=True)
    employee_contract_type = serializers.CharField(source='employee.contract_type.name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    resignation_type_display = serializers.CharField(source='get_resignation_type_display', read_only=True)
    has_labor_contract = serializers.BooleanField(read_only=True)
    checklist_progress = serializers.IntegerField(read_only=True)

    class Meta:
        model = ResignationRequest
        fields = '__all__'