from django.contrib import admin
from .models import SalaryStructure, SalarySection, SalaryItem, EmployeeSalaryAssignment


class SalarySectionInline(admin.TabularInline):
    model = SalarySection
    extra = 1
    fields = ['code', 'name', 'order']


class SalaryItemInline(admin.TabularInline):
    model = SalaryItem
    extra = 1
    fields = ['code', 'name', 'parent', 'order', 'is_kpi', 'target_value', 'target_unit', 'max_bonus']


@admin.register(SalaryStructure)
class SalaryStructureAdmin(admin.ModelAdmin):
    list_display  = ['name', 'is_active', 'created_at']
    list_filter   = ['is_active']
    search_fields = ['name']
    inlines       = [SalarySectionInline]


@admin.register(SalarySection)
class SalarySectionAdmin(admin.ModelAdmin):
    list_display  = ['code', 'name', 'structure', 'order']
    list_filter   = ['structure']
    inlines       = [SalaryItemInline]


@admin.register(SalaryItem)
class SalaryItemAdmin(admin.ModelAdmin):
    list_display  = ['code', 'name', 'section', 'parent', 'is_kpi', 'target_value', 'target_unit', 'max_bonus']
    list_filter   = ['section__structure', 'is_kpi']
    search_fields = ['name', 'code']


@admin.register(EmployeeSalaryAssignment)
class EmployeeSalaryAssignmentAdmin(admin.ModelAdmin):
    list_display  = ['employee', 'structure', 'effective_date', 'created_at']
    list_filter   = ['structure']
    search_fields = ['employee__full_name', 'employee__employee_code']
    ordering      = ['-effective_date']
