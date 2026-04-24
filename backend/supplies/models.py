from django.db import models

class SupplyCategory(models.Model):
    """Danh mục Văn phòng phẩm"""
    UNIT_CHOICES = [
        ('cai', 'Cái'),
        ('hop', 'Hộp'),
        ('tap', 'Tập'),
        ('cuon', 'Cuộn'),
        ('chiec', 'Chiếc'),
        ('bo', 'Bộ'),
        ('goi', 'Gói'),
        ('lit', 'Lít'),
        ('kg', 'Kg'),
        ('khac', 'Khác'),
    ]

    code = models.CharField(max_length=20, unique=True, verbose_name='Mã VPP')
    name = models.CharField(max_length=200, verbose_name='Tên VPP')
    unit = models.CharField(max_length=20, choices=UNIT_CHOICES, default='cai', verbose_name='Đơn vị tính')
    description = models.TextField(blank=True, verbose_name='Mô tả')
    min_stock = models.IntegerField(default=0, verbose_name='Tồn kho tối thiểu')
    is_active = models.BooleanField(default=True, verbose_name='Đang sử dụng')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.code} - {self.name}"

    def save(self, *args, **kwargs):
        if not self.code:
            last = SupplyCategory.objects.order_by('-id').first()
            next_id = (last.id + 1) if last else 1
            self.code = f"VPP{str(next_id).zfill(3)}"
        super().save(*args, **kwargs)

    class Meta:
        verbose_name = 'Danh mục VPP'
        ordering = ['code']


class SupplyStock(models.Model):
    """Tồn kho VPP"""
    item = models.OneToOneField(
        SupplyCategory, on_delete=models.CASCADE,
        related_name='stock', verbose_name='VPP'
    )
    quantity = models.IntegerField(default=0, verbose_name='Số lượng tồn')
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.item.name} - {self.quantity} {self.item.get_unit_display()}"

    class Meta:
        verbose_name = 'Tồn kho VPP'


class SupplyImport(models.Model):
    """Nhập kho VPP"""
    item = models.ForeignKey(
        SupplyCategory, on_delete=models.CASCADE,
        related_name='imports', verbose_name='VPP'
    )
    quantity = models.IntegerField(verbose_name='Số lượng nhập')
    unit_price = models.DecimalField(
        max_digits=12, decimal_places=0,
        default=0, verbose_name='Đơn giá'
    )
    import_date = models.DateField(verbose_name='Ngày nhập')
    note = models.TextField(blank=True, verbose_name='Ghi chú')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Nhập {self.item.name} - {self.quantity} {self.item.get_unit_display()}"

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        # Cập nhật tồn kho
        stock, _ = SupplyStock.objects.get_or_create(item=self.item)
        stock.quantity += self.quantity
        stock.save()

    class Meta:
        verbose_name = 'Nhập kho VPP'
        ordering = ['-import_date']


class SupplyExport(models.Model):
    """Cấp phát VPP"""
    item = models.ForeignKey(
        SupplyCategory, on_delete=models.CASCADE,
        related_name='exports', verbose_name='VPP'
    )
    quantity = models.IntegerField(verbose_name='Số lượng cấp')
    employee = models.ForeignKey(
        'employees.Employee', on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='supply_exports', verbose_name='Nhân viên nhận'
    )
    department = models.ForeignKey(
        'master_data.Department', on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='supply_exports', verbose_name='Bộ phận nhận'
    )
    export_date = models.DateField(verbose_name='Ngày cấp')
    note = models.TextField(blank=True, verbose_name='Ghi chú')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Cấp {self.item.name} - {self.quantity} {self.item.get_unit_display()}"

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        # Cập nhật tồn kho
        stock, _ = SupplyStock.objects.get_or_create(item=self.item)
        stock.quantity -= self.quantity
        stock.save()

    class Meta:
        verbose_name = 'Cấp phát VPP'
        ordering = ['-export_date']