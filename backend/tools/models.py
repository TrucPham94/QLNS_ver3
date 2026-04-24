from django.db import models

class ToolCategory(models.Model):
    """Danh mục Công cụ dụng cụ"""
    UNIT_CHOICES = [
        ('cai', 'Cái'),
        ('bo', 'Bộ'),
        ('chiec', 'Chiếc'),
        ('hop', 'Hộp'),
        ('khac', 'Khác'),
    ]

    code = models.CharField(max_length=20, unique=True, verbose_name='Mã danh mục')
    name = models.CharField(max_length=200, verbose_name='Tên danh mục')
    unit = models.CharField(max_length=20, choices=UNIT_CHOICES, default='cai', verbose_name='Đơn vị tính')
    description = models.TextField(blank=True, verbose_name='Mô tả')
    is_active = models.BooleanField(default=True, verbose_name='Đang sử dụng')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.code} - {self.name}"

    def save(self, *args, **kwargs):
        if not self.code:
            last = ToolCategory.objects.order_by('-id').first()
            next_id = (last.id + 1) if last else 1
            self.code = f"DM{str(next_id).zfill(3)}"
        super().save(*args, **kwargs)

    class Meta:
        verbose_name = 'Danh mục CCDC'
        ordering = ['code']


class Tool(models.Model):
    """Công cụ dụng cụ"""
    STATUS_CHOICES = [
        ('in_stock', 'Trong kho'),
        ('in_use', 'Đang sử dụng'),
        ('returned', 'Đã thu hồi'),
        ('disposed', 'Đã thanh lý'),
    ]

    CONDITION_CHOICES = [
        ('good', 'Tốt'),
        ('fair', 'Bình thường'),
        ('poor', 'Cần sửa chữa'),
        ('broken', 'Hỏng'),
    ]

    code = models.CharField(max_length=20, unique=True, verbose_name='Mã CCDC')
    name = models.CharField(max_length=200, verbose_name='Tên CCDC')
    category = models.ForeignKey(
        ToolCategory, on_delete=models.SET_NULL,
        null=True, related_name='tools', verbose_name='Danh mục'
    )
    serial_number = models.CharField(max_length=100, blank=True, verbose_name='Số serial')
    unit = models.CharField(max_length=20, choices=ToolCategory.UNIT_CHOICES, default='cai', verbose_name='Đơn vị')
    purchase_date = models.DateField(null=True, blank=True, verbose_name='Ngày mua')
    purchase_price = models.DecimalField(
        max_digits=12, decimal_places=0,
        default=0, verbose_name='Giá mua'
    )
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='in_stock', verbose_name='Trạng thái')
    condition = models.CharField(max_length=20, choices=CONDITION_CHOICES, default='good', verbose_name='Tình trạng')
    note = models.TextField(blank=True, verbose_name='Ghi chú')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.code} - {self.name}"

    def save(self, *args, **kwargs):
        if not self.code:
            last = Tool.objects.order_by('-id').first()
            next_id = (last.id + 1) if last else 1
            self.code = f"CCDC{str(next_id).zfill(3)}"
        super().save(*args, **kwargs)

    class Meta:
        verbose_name = 'Công cụ dụng cụ'
        ordering = ['code']


class ToolTransaction(models.Model):
    """Lịch sử cấp phát / thu hồi CCDC"""
    TYPE_CHOICES = [
        ('import', 'Nhập kho'),
        ('export', 'Cấp phát'),
        ('return', 'Thu hồi'),
        ('dispose', 'Thanh lý'),
    ]

    tool = models.ForeignKey(
        Tool, on_delete=models.CASCADE,
        related_name='transactions', verbose_name='CCDC'
    )
    transaction_type = models.CharField(max_length=20, choices=TYPE_CHOICES, verbose_name='Loại giao dịch')
    employee = models.ForeignKey(
        'employees.Employee', on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='tool_transactions', verbose_name='Nhân viên'
    )
    department = models.ForeignKey(
        'master_data.Department', on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='tool_transactions', verbose_name='Bộ phận'
    )
    date = models.DateField(verbose_name='Ngày')
    condition_before = models.CharField(
        max_length=20, choices=Tool.CONDITION_CHOICES,
        null=True, blank=True, verbose_name='Tình trạng trước'
    )
    condition_after = models.CharField(
        max_length=20, choices=Tool.CONDITION_CHOICES,
        null=True, blank=True, verbose_name='Tình trạng sau'
    )
    note = models.TextField(blank=True, verbose_name='Ghi chú')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.get_transaction_type_display()} - {self.tool.name}"

    class Meta:
        verbose_name = 'Giao dịch CCDC'
        ordering = ['-date', '-created_at']