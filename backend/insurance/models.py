from django.db import models

class InsuranceProfile(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Chờ báo tăng'),
        ('active', 'Đang đóng'),
        ('paused', 'Tạm dừng'),
        ('stopped', 'Đã dừng'),
    ]

    employee = models.OneToOneField(
        'employees.Employee', on_delete=models.CASCADE,
        related_name='insurance_profile', verbose_name='Nhân viên'
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending', verbose_name='Trạng thái')
    bhxh_number = models.CharField(max_length=50, blank=True, verbose_name='Số sổ BHXH')
    bhyt_number = models.CharField(max_length=50, blank=True, verbose_name='Số thẻ BHYT')
    bhyt_expiry = models.DateField(null=True, blank=True, verbose_name='Ngày hết hạn BHYT')
    hospital = models.CharField(max_length=200, blank=True, verbose_name='Nơi KCB ban đầu')
    start_date = models.DateField(null=True, blank=True, verbose_name='Ngày bắt đầu đóng BH')
    salary_base = models.DecimalField(
        max_digits=12, decimal_places=0,
        default=0, verbose_name='Mức lương đóng BH'
    )
    note = models.TextField(blank=True, verbose_name='Ghi chú')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.employee.full_name} - {self.get_status_display()}"

    class Meta:
        verbose_name = 'Hồ sơ Bảo hiểm'
        ordering = ['-created_at']


class InsuranceHistory(models.Model):
    ACTION_CHOICES = [
        ('created', 'Tạo hồ sơ'),
        ('activated', 'Báo tăng BH'),
        ('paused', 'Tạm dừng'),
        ('stopped', 'Dừng đóng'),
        ('updated', 'Cập nhật thông tin'),
        ('salary_updated', 'Cập nhật mức đóng'),
    ]

    profile = models.ForeignKey(
        InsuranceProfile, on_delete=models.CASCADE,
        related_name='histories', verbose_name='Hồ sơ BH'
    )
    action = models.CharField(max_length=20, choices=ACTION_CHOICES, verbose_name='Hành động')
    note = models.TextField(blank=True, verbose_name='Ghi chú')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.profile.employee.full_name} - {self.get_action_display()}"

    class Meta:
        verbose_name = 'Lịch sử BH'
        ordering = ['-created_at']


class InsuranceSalaryHistory(models.Model):
    profile = models.ForeignKey(
        InsuranceProfile, on_delete=models.CASCADE,
        related_name='salary_histories', verbose_name='Hồ sơ BH'
    )
    salary_base = models.DecimalField(
        max_digits=12, decimal_places=0,
        verbose_name='Mức lương đóng BH'
    )
    effective_date = models.DateField(verbose_name='Ngày áp dụng')
    note = models.TextField(blank=True, verbose_name='Ghi chú')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.profile.employee.full_name} - {self.salary_base}"

    class Meta:
        verbose_name = 'Lịch sử mức đóng BH'
        ordering = ['-effective_date']