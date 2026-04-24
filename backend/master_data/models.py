from django.db import models

class Branch(models.Model):
    """Chi nhánh"""
    name = models.CharField(max_length=200, verbose_name='Tên chi nhánh')
    code = models.CharField(max_length=10, unique=True, blank=True, default='', verbose_name='Mã viết tắt')
    address = models.TextField(blank=True, verbose_name='Địa chỉ')
    is_active = models.BooleanField(default=True, verbose_name='Đang hoạt động')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = 'Chi nhánh'


class Department(models.Model):
    """Phòng ban"""
    branch = models.ForeignKey(Branch, on_delete=models.CASCADE, verbose_name='Chi nhánh')
    name = models.CharField(max_length=200, verbose_name='Tên phòng ban')
    is_active = models.BooleanField(default=True, verbose_name='Đang hoạt động')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.branch.name}"

    class Meta:
        verbose_name = 'Phòng ban'


class Position(models.Model):
    ROLE_CHOICES = [
        ('manager', 'Quản lý'),
        ('employee', 'Nhân viên'),
    ]

    """Vị trí"""
    department = models.ForeignKey(Department, on_delete=models.CASCADE, verbose_name='Phòng ban')
    name = models.CharField(max_length=200, verbose_name='Tên vị trí')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='employee', verbose_name='Loại vị trí')
    is_active = models.BooleanField(default=True, verbose_name='Đang hoạt động')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.department.name}"

    class Meta:
        verbose_name = 'Vị trí'

# Loại hợp đồng 
class ContractType(models.Model):
    """Loại hợp đồng"""
    name = models.CharField(max_length=200, verbose_name='Loại hợp đồng')
    review_days = models.IntegerField(
        default=0,
        verbose_name='Số ngày đánh giá lại',
        help_text='VD: Thử việc = 60 ngày, Học việc = 10 ngày, HĐLĐ 1 năm = 365 ngày'
    )
    has_insurance = models.BooleanField(default=False, verbose_name='Có bảo hiểm')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = 'Loại hợp đồng'

class WorkGroup(models.Model):
    """Nhóm công việc"""
    name = models.CharField(max_length=200, verbose_name='Nhóm công việc')
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.name

    class Meta:
        verbose_name = 'Nhóm công việc'
    
# Holiday
class Holiday(models.Model):
    name = models.CharField(max_length=200, verbose_name='Tên ngày lễ')
    date = models.DateField(verbose_name='Ngày nghỉ lễ')
    is_recurring = models.BooleanField(
        default=True,
        verbose_name='Lặp lại hàng năm',
        help_text='Tick nếu ngày lễ này lặp lại mỗi năm (VD: Tết, 30/4...)'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.name} - {self.date}"

    class Meta:
        verbose_name = 'Ngày lễ'
        ordering = ['date']