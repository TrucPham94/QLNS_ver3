from rest_framework import serializers
from .models import Employee, ContractHistory, TransferHistory, EmployeeDocument, EmployeeAchievement, EmployeeDiscipline

class EmployeeSerializer(serializers.ModelSerializer):
    branch_name = serializers.CharField(source='branch.name', read_only=True)
    department_name = serializers.CharField(source='department.name', read_only=True)
    position_name = serializers.CharField(source='position.name', read_only=True)
    contract_type_name = serializers.CharField(source='contract_type.name', read_only=True)
    work_group_name = serializers.CharField(source='work_group.name', read_only=True)
    gender_display = serializers.CharField(source='get_gender_display', read_only=True)
    marital_status_display = serializers.CharField(source='get_marital_status_display', read_only=True)
    education_display = serializers.CharField(source='get_education_display', read_only=True)
    source_display = serializers.CharField(source='get_source_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    relative1_relation_display = serializers.CharField(source='get_relative1_relation_display', read_only=True)
    relative2_relation_display = serializers.CharField(source='get_relative2_relation_display', read_only=True)
    contract_type_review_days = serializers.IntegerField(source='contract_type.review_days', read_only=True)

    class Meta:
        model = Employee
        fields = '__all__'



class ContractHistorySerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.full_name', read_only=True)
    employee_code = serializers.CharField(source='employee.employee_code', read_only=True)
    old_contract_type_name = serializers.CharField(source='old_contract_type.name', read_only=True)
    new_contract_type_name = serializers.CharField(source='new_contract_type.name', read_only=True)
    result_display = serializers.CharField(source='get_result_display', read_only=True)

    class Meta:
        model = ContractHistory
        fields = '__all__'


class TransferHistorySerializer(serializers.ModelSerializer):
    employee_name = serializers.CharField(source='employee.full_name', read_only=True)
    employee_code = serializers.CharField(source='employee.employee_code', read_only=True)
    old_position_name = serializers.CharField(source='old_position.name', read_only=True)
    old_department_name = serializers.CharField(source='old_department.name', read_only=True)
    old_branch_name = serializers.CharField(source='old_branch.name', read_only=True)
    new_position_name = serializers.CharField(source='new_position.name', read_only=True)
    new_department_name = serializers.CharField(source='new_department.name', read_only=True)
    new_branch_name = serializers.CharField(source='new_branch.name', read_only=True)

    class Meta:
        model = TransferHistory
        fields = '__all__'


class EmployeeDocumentSerializer(serializers.ModelSerializer):
    doc_type_display = serializers.CharField(source='get_doc_type_display', read_only=True)
    file_url = serializers.SerializerMethodField()
    file_name = serializers.SerializerMethodField()

    def get_file_url(self, obj):
        request = self.context.get('request')
        if obj.file and request:
            return request.build_absolute_uri(obj.file.url)
        return None

    def get_file_name(self, obj):
        if obj.file:
            return obj.file.name.split('/')[-1]
        return None

    class Meta:
        model = EmployeeDocument
        fields = '__all__'


class EmployeeAchievementSerializer(serializers.ModelSerializer):
    achievement_type_display = serializers.CharField(source='get_achievement_type_display', read_only=True)

    class Meta:
        model = EmployeeAchievement
        fields = '__all__'


class EmployeeDisciplineSerializer(serializers.ModelSerializer):
    violation_type_display = serializers.CharField(source='get_violation_type_display', read_only=True)
    penalty_display = serializers.CharField(source='get_penalty_display', read_only=True)

    class Meta:
        model = EmployeeDiscipline
        fields = '__all__'
