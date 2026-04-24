from rest_framework import serializers
from .models import ToolCategory, Tool, ToolTransaction

class ToolCategorySerializer(serializers.ModelSerializer):
    unit_display = serializers.CharField(source='get_unit_display', read_only=True)
    total_tools = serializers.IntegerField(source='tools.count', read_only=True)

    class Meta:
        model = ToolCategory
        fields = '__all__'
        read_only_fields = ['code']


class ToolSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_code = serializers.CharField(source='category.code', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    condition_display = serializers.CharField(source='get_condition_display', read_only=True)
    unit_display = serializers.CharField(source='get_unit_display', read_only=True)
    current_employee_name = serializers.SerializerMethodField()
    current_employee_code = serializers.SerializerMethodField()
    current_department_name = serializers.SerializerMethodField()

    class Meta:
        model = Tool
        fields = '__all__'
        read_only_fields = ['code']

    def get_current_employee_name(self, obj):
        last = obj.transactions.filter(transaction_type='export').last()
        if last and obj.status == 'in_use':
            return last.employee.full_name if last.employee else None
        return None

    def get_current_employee_code(self, obj):
        last = obj.transactions.filter(transaction_type='export').last()
        if last and obj.status == 'in_use':
            return last.employee.employee_code if last.employee else None
        return None

    def get_current_department_name(self, obj):
        last = obj.transactions.filter(transaction_type='export').last()
        if last and obj.status == 'in_use':
            return last.department.name if last.department else None
        return None


class ToolTransactionSerializer(serializers.ModelSerializer):
    tool_name = serializers.CharField(source='tool.name', read_only=True)
    tool_code = serializers.CharField(source='tool.code', read_only=True)
    employee_name = serializers.CharField(source='employee.full_name', read_only=True)
    employee_code = serializers.CharField(source='employee.employee_code', read_only=True)
    department_name = serializers.CharField(source='department.name', read_only=True)
    transaction_type_display = serializers.CharField(source='get_transaction_type_display', read_only=True)
    condition_before_display = serializers.CharField(source='get_condition_before_display', read_only=True)
    condition_after_display = serializers.CharField(source='get_condition_after_display', read_only=True)

    class Meta:
        model = ToolTransaction
        fields = '__all__'