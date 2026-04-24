from rest_framework import serializers
from .models import (
    SalaryStructure, SalarySection, SalaryItem,
    EmployeeSalaryAssignment, Payroll, PayrollItemValue,
)


# --- SalaryItem ---

class SalaryItemSerializer(serializers.ModelSerializer):
    """Flat — dùng cho create/update"""
    class Meta:
        model  = SalaryItem
        fields = '__all__'


class SalaryItemTreeSerializer(serializers.ModelSerializer):
    """Recursive — dùng để hiển thị cây phân cấp"""
    children = serializers.SerializerMethodField()

    class Meta:
        model  = SalaryItem
        fields = ['id', 'code', 'name', 'order', 'parent',
                  'is_kpi', 'target_value', 'target_unit', 'max_bonus',
                  'children']

    def get_children(self, obj):
        qs = obj.children.order_by('order')
        return SalaryItemTreeSerializer(qs, many=True).data


# --- SalarySection ---

class SalarySectionSerializer(serializers.ModelSerializer):
    """Flat — dùng cho create/update"""
    class Meta:
        model  = SalarySection
        fields = '__all__'


class SalarySectionDetailSerializer(serializers.ModelSerializer):
    """Nested với items gốc (parent=None), items tự hiển thị cây con"""
    items = serializers.SerializerMethodField()

    class Meta:
        model  = SalarySection
        fields = ['id', 'code', 'name', 'order', 'items']

    def get_items(self, obj):
        # Chỉ lấy dòng gốc, children tự nest qua SalaryItemTreeSerializer
        qs = obj.items.filter(parent=None).order_by('order')
        return SalaryItemTreeSerializer(qs, many=True).data


# --- SalaryStructure ---

class SalaryStructureSerializer(serializers.ModelSerializer):
    """List view — thông tin cơ bản"""
    class Meta:
        model  = SalaryStructure
        fields = ['id', 'name', 'description', 'is_active', 'created_at', 'updated_at']


class SalaryStructureDetailSerializer(serializers.ModelSerializer):
    """Detail view — full cây section → item → children"""
    sections = SalarySectionDetailSerializer(many=True, read_only=True)

    class Meta:
        model  = SalaryStructure
        fields = ['id', 'name', 'description', 'is_active', 'created_at', 'updated_at', 'sections']


# --- EmployeeSalaryAssignment ---

class EmployeeSalaryAssignmentSerializer(serializers.ModelSerializer):
    employee_name      = serializers.CharField(source='employee.full_name', read_only=True)
    employee_code      = serializers.CharField(source='employee.employee_code', read_only=True)
    employee_position  = serializers.CharField(source='employee.position.name', read_only=True)
    employee_department = serializers.CharField(source='employee.department.name', read_only=True)
    structure_name     = serializers.CharField(source='structure.name', read_only=True)

    class Meta:
        model  = EmployeeSalaryAssignment
        fields = [
            'id', 'employee', 'employee_name', 'employee_code',
            'employee_position', 'employee_department',
            'structure', 'structure_name',
            'effective_date', 'note', 'created_at',
        ]


# --- PayrollItemValue ---

class PayrollItemValueSerializer(serializers.ModelSerializer):
    item_code    = serializers.CharField(source='salary_item.code', read_only=True)
    item_name    = serializers.CharField(source='salary_item.name', read_only=True)
    section_code = serializers.CharField(source='salary_item.section.code', read_only=True)
    section_name = serializers.CharField(source='salary_item.section.name', read_only=True)
    section_order = serializers.IntegerField(source='salary_item.section.order', read_only=True)
    item_order   = serializers.IntegerField(source='salary_item.order', read_only=True)
    is_kpi       = serializers.BooleanField(source='salary_item.is_kpi', read_only=True)
    target_value = serializers.DecimalField(
        source='salary_item.target_value',
        max_digits=15, decimal_places=2, read_only=True
    )
    target_unit  = serializers.CharField(source='salary_item.target_unit', read_only=True)
    max_bonus    = serializers.DecimalField(
        source='salary_item.max_bonus',
        max_digits=15, decimal_places=0, read_only=True
    )

    class Meta:
        model  = PayrollItemValue
        fields = [
            'id', 'salary_item', 'item_code', 'item_name',
            'section_code', 'section_name', 'section_order', 'item_order',
            'is_kpi', 'target_value', 'target_unit', 'max_bonus',
            'actual_value', 'kpi_score', 'value', 'note',
        ]


# --- Payroll ---

class PayrollSerializer(serializers.ModelSerializer):
    """List view"""
    employee_name = serializers.CharField(source='employee.full_name', read_only=True)
    employee_code = serializers.CharField(source='employee.employee_code', read_only=True)
    structure_name = serializers.CharField(source='structure.name', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)

    class Meta:
        model  = Payroll
        fields = [
            'id', 'employee', 'employee_name', 'employee_code',
            'structure', 'structure_name',
            'month', 'year', 'status', 'status_display',
            'note', 'approved_by', 'approved_at',
            'created_at', 'updated_at',
        ]


class PayrollDetailSerializer(serializers.ModelSerializer):
    """Detail view — kèm toàn bộ item values"""
    employee_name       = serializers.CharField(source='employee.full_name', read_only=True)
    employee_code       = serializers.CharField(source='employee.employee_code', read_only=True)
    employee_position   = serializers.CharField(source='employee.position.name', read_only=True)
    employee_department = serializers.CharField(source='employee.department.name', read_only=True)
    structure_name      = serializers.CharField(source='structure.name', read_only=True)
    status_display      = serializers.CharField(source='get_status_display', read_only=True)
    item_values         = PayrollItemValueSerializer(many=True, read_only=True)

    class Meta:
        model  = Payroll
        fields = [
            'id', 'employee', 'employee_name', 'employee_code',
            'employee_position', 'employee_department',
            'structure', 'structure_name',
            'month', 'year', 'status', 'status_display',
            'note', 'approved_by', 'approved_at',
            'created_at', 'updated_at',
            'item_values',
        ]
