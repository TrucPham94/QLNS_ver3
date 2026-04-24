from django.db import models
from employees.models import Employee


class SalaryStructure(models.Model):
    """Cơ cấu lương — template dùng lại cho nhiều nhân viên"""
    name        = models.CharField(max_length=200, verbose_name='Tên cơ cấu lương')
    description = models.TextField(blank=True, verbose_name='Mô tả')
    is_active   = models.BooleanField(default=True, verbose_name='Đang áp dụng')
    created_at  = models.DateTimeField(auto_now_add=True)
    updated_at  = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = 'Cơ cấu lương'
        ordering = ['name']


class SalarySection(models.Model):
    """Mục lớn trong cơ cấu: I. Lương cơ bản, II. Phụ cấp, III. KPIs..."""
    structure = models.ForeignKey(
        SalaryStructure, on_delete=models.CASCADE,
        related_name='sections', verbose_name='Cơ cấu lương'
    )
    code  = models.CharField(max_length=20, verbose_name='Mã mục')   # "I", "II", "III"
    name  = models.CharField(max_length=200, verbose_name='Tên mục')
    order = models.PositiveIntegerField(default=0, verbose_name='Thứ tự')

    def __str__(self):
        return f"{self.code}. {self.name} — {self.structure.name}"

    class Meta:
        verbose_name = 'Mục cơ cấu lương'
        ordering = ['order']
        unique_together = ['structure', 'code']


class SalaryItem(models.Model):
    """
    Dòng trong section, hỗ trợ phân cấp (1, 1.1, 1.2...).
    - Dòng cha (parent=None): chỉ để gom nhóm, không có target.
    - Dòng con (leaf): có target_value và max_bonus nếu là KPI.
    """
    section = models.ForeignKey(
        SalarySection, on_delete=models.CASCADE,
        related_name='items', verbose_name='Mục'
    )
    parent = models.ForeignKey(
        'self', on_delete=models.CASCADE,
        null=True, blank=True,
        related_name='children', verbose_name='Dòng cha'
    )
    code  = models.CharField(max_length=20, verbose_name='Mã dòng')   # "1", "1.1", "1.2"
    name  = models.CharField(max_length=200, verbose_name='Tên dòng')
    order = models.PositiveIntegerField(default=0, verbose_name='Thứ tự')

    # Chỉ leaf node KPI mới dùng 2 field này
    is_kpi       = models.BooleanField(default=False, verbose_name='Là KPI')
    target_value = models.DecimalField(
        max_digits=15, decimal_places=2,
        null=True, blank=True,
        verbose_name='Mục tiêu KPI',
        help_text='Ngưỡng đạt 100% — có thể là tiền, số lượng, tỷ lệ %...'
    )
    target_unit = models.CharField(
        max_length=50, blank=True,
        verbose_name='Đơn vị mục tiêu',
        help_text='VD: VNĐ, khách, %, đơn hàng...'
    )
    max_bonus = models.DecimalField(
        max_digits=15, decimal_places=0,
        null=True, blank=True,
        verbose_name='Thưởng tối đa (VNĐ)',
        help_text='Số tiền thưởng khi đạt 100% mục tiêu'
    )

    def __str__(self):
        return f"{self.section.code}.{self.code} {self.name}"

    @property
    def is_leaf(self):
        return not self.children.exists()

    class Meta:
        verbose_name = 'Dòng cơ cấu lương'
        ordering = ['order']
        unique_together = ['section', 'code']


class EmployeeSalaryAssignment(models.Model):
    """HR gán nhân viên vào cơ cấu lương — lưu lịch sử khi đổi cơ cấu"""
    employee       = models.ForeignKey(
        Employee, on_delete=models.CASCADE,
        related_name='salary_assignments', verbose_name='Nhân viên'
    )
    structure      = models.ForeignKey(
        SalaryStructure, on_delete=models.PROTECT,
        related_name='assignments', verbose_name='Cơ cấu lương'
    )
    effective_date = models.DateField(verbose_name='Ngày hiệu lực')
    note           = models.TextField(blank=True, verbose_name='Ghi chú')
    created_at     = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.employee.full_name} — {self.structure.name} ({self.effective_date})"

    class Meta:
        verbose_name = 'Gán cơ cấu lương'
        ordering = ['-effective_date']


class Payroll(models.Model):
    STATUS_CHOICES = [
        ('draft',    'Nháp'),
        ('approved', 'Đã duyệt'),
        ('paid',     'Đã thanh toán'),
    ]

    employee  = models.ForeignKey(
        Employee, on_delete=models.CASCADE,
        related_name='payrolls', verbose_name='Nhân viên'
    )
    structure = models.ForeignKey(
        SalaryStructure, on_delete=models.PROTECT,
        related_name='payrolls', verbose_name='Cơ cấu lương'
    )
    month  = models.PositiveIntegerField(verbose_name='Tháng')
    year   = models.PositiveIntegerField(verbose_name='Năm')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='draft', verbose_name='Trạng thái')
    note   = models.TextField(blank=True, verbose_name='Ghi chú')

    approved_by = models.CharField(max_length=100, blank=True, verbose_name='Người duyệt')
    approved_at = models.DateTimeField(null=True, blank=True, verbose_name='Ngày duyệt')

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.employee.full_name} — {self.month}/{self.year}"

    class Meta:
        verbose_name = 'Bảng lương'
        ordering = ['-year', '-month']
        unique_together = ['employee', 'month', 'year']


class PayrollItemValue(models.Model):
    """Giá trị thực tế từng dòng trong bảng lương — nhập từ file Excel"""
    payroll     = models.ForeignKey(
        Payroll, on_delete=models.CASCADE,
        related_name='item_values', verbose_name='Bảng lương'
    )
    salary_item = models.ForeignKey(
        SalaryItem, on_delete=models.PROTECT,
        related_name='payroll_values', verbose_name='Dòng cơ cấu'
    )

    # Với KPI item: actual_value là giá trị thực tế (doanh số, số khách...)
    # Hệ thống tự tính kpi_score = actual_value / target_value * 100
    actual_value = models.DecimalField(
        max_digits=15, decimal_places=2,
        null=True, blank=True,
        verbose_name='Thực tế',
        help_text='Giá trị thực tế đạt được (chỉ KPI item)'
    )
    kpi_score = models.DecimalField(
        max_digits=6, decimal_places=2,
        null=True, blank=True,
        verbose_name='% đạt KPI',
        help_text='Tự tính: actual_value / target_value × 100'
    )

    # Số tiền cuối cùng hiển thị trên bảng lương
    value = models.DecimalField(
        max_digits=15, decimal_places=0,
        verbose_name='Số tiền (VNĐ)'
    )
    note = models.CharField(max_length=200, blank=True, verbose_name='Ghi chú')

    def save(self, *args, **kwargs):
        # Tự tính kpi_score nếu là KPI item và có đủ dữ liệu
        if (self.salary_item.is_kpi
                and self.actual_value is not None
                and self.salary_item.target_value
                and self.salary_item.target_value > 0):
            self.kpi_score = round(
                float(self.actual_value) / float(self.salary_item.target_value) * 100, 2
            )
        super().save(*args, **kwargs)

    def __str__(self):
        return f"{self.payroll} — {self.salary_item.name}: {self.value:,}"

    class Meta:
        verbose_name = 'Giá trị bảng lương'
        unique_together = ['payroll', 'salary_item']
