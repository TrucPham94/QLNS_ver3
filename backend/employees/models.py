from django.db import models
from master_data.models import Branch, Department, Position, ContractType, WorkGroup

from datetime import datetime

class Employee(models.Model):
    GENDER_CHOICES = [
        ('male', 'Nam'),
        ('female', 'Nữ'),
    ]
    MARITAL_CHOICES = [
        ('single', 'Độc thân'),
        ('married', 'Đã kết hôn'),
        ('divorced', 'Đã ly hôn'),
        ('widowed', 'Góa'),
    ]
    EDUCATION_CHOICES = [
        ('thpt', 'THPT'),
        ('trung_cap', 'Trung cấp'),
        ('cao_dang', 'Cao đẳng'),
        ('dai_hoc', 'Đại học'),
        ('sau_dai_hoc', 'Sau đại học'),
        ('khac', 'Khác'),
    ]
    SOURCE_CHOICES = [
        ('facebook', 'Facebook'),
        ('website', 'Website'),
        ('referral', 'Giới thiệu'),
        ('walk_in', 'Tự đến'),
        ('other', 'Khác'),
    ]
    # STATUS_CHOICES = [
    #     ('active', 'Đang làm việc'),
    #     ('probation', 'Thử việc'),
    #     ('resigned', 'Đã nghỉ việc'),
    #     ('terminated', 'Bị cho thôi việc'),
    # ]
    STATUS_CHOICES = [
        ('active', 'Đang làm việc'),
        ('resigned', 'Đã nghỉ việc'),
        ('terminated', 'Cho thôi việc'),
    ]

    RELATION_CHOICES = [
        ('parent', 'Cha/Mẹ'),
        ('sibling', 'Anh/Chị/Em'),
        ('spouse', 'Vợ/Chồng'),
        ('child', 'Con'),
        ('other', 'Khác'),
    ]

    # Header
    request_number = models.CharField(max_length=50, blank=True, verbose_name='Số phiếu đề nghị tuyển dụng')
    decision_number = models.CharField(max_length=50, blank=True, verbose_name='Số thông báo điều chuyển/quyết định')
    start_date = models.DateField(verbose_name='Ngày bắt đầu quá trình')

    # PHẦN A - Thông tin cá nhân
    full_name = models.CharField(max_length=100, verbose_name='Họ tên')
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, verbose_name='Giới tính')
    birth_date = models.DateField(verbose_name='Ngày sinh')
    hometown = models.CharField(max_length=200, verbose_name='Quê quán')
    ethnicity = models.CharField(max_length=50, verbose_name='Dân tộc')
    nationality = models.CharField(max_length=50, default='Việt Nam', verbose_name='Quốc tịch')

    # CMND/CCCD
    id_card = models.CharField(max_length=20, blank=True, verbose_name='CMND')
    cccd = models.CharField(max_length=20, verbose_name='CCCD')
    id_issue_date = models.DateField(verbose_name='Ngày cấp')
    id_issue_place = models.CharField(max_length=200, verbose_name='Nơi cấp')

    # Địa chỉ
    permanent_address = models.TextField(verbose_name='Địa chỉ thường trú')
    current_address = models.TextField(blank=True, verbose_name='Nơi ở hiện tại')

    # Thuế
    tax_code = models.CharField(max_length=20, blank=True, verbose_name='MST TNCN')
    tax_info = models.TextField(blank=True, verbose_name='Thông tin đăng ký MST TNCN')

    # Liên hệ
    phone = models.CharField(max_length=15, verbose_name='Số điện thoại')
    email = models.EmailField(verbose_name='Email')

    # Học vấn
    education = models.CharField(max_length=20, choices=EDUCATION_CHOICES, verbose_name='Trình độ văn hóa')
    professional_level = models.CharField(max_length=100, blank=True, verbose_name='Trình độ chuyên môn')
    major = models.CharField(max_length=100, blank=True, verbose_name='Chuyên ngành')
    other_certificate = models.TextField(blank=True, verbose_name='Bằng cấp khác')

    # Khác
    source = models.CharField(max_length=50, choices=SOURCE_CHOICES, verbose_name='Nguồn ứng tuyển')
    marital_status = models.CharField(max_length=20, choices=MARITAL_CHOICES, verbose_name='Tình trạng hôn nhân')

    # Người thân 1
    relative1_name = models.CharField(max_length=100, blank=True, verbose_name='Họ tên người thân 1')
    relative1_relation = models.CharField(max_length=20, choices=RELATION_CHOICES, blank=True, verbose_name='Quan hệ 1')
    relative1_phone = models.CharField(max_length=15, blank=True, verbose_name='SĐT khẩn cấp 1')

    # Người thân 2
    relative2_name = models.CharField(max_length=100, blank=True, verbose_name='Họ tên người thân 2')
    relative2_relation = models.CharField(max_length=20, choices=RELATION_CHOICES, blank=True, verbose_name='Quan hệ 2')
    relative2_phone = models.CharField(max_length=15, blank=True, verbose_name='SĐT khẩn cấp 2')

    # PHẦN B - Quá trình làm việc
    position = models.ForeignKey(Position, on_delete=models.SET_NULL, null=True, verbose_name='Chức vụ')
    sales_team = models.CharField(max_length=100, blank=True, verbose_name='Đội bán hàng')
    department = models.ForeignKey(Department, on_delete=models.SET_NULL, null=True, verbose_name='Bộ phận/Ngành hàng')
    branch = models.ForeignKey(Branch, on_delete=models.SET_NULL, null=True, verbose_name='Nơi làm việc')
    work_group = models.ForeignKey(WorkGroup, on_delete=models.SET_NULL, null=True, blank=True, verbose_name='Nhóm công việc')
    contract_type = models.ForeignKey(ContractType, on_delete=models.SET_NULL, null=True, blank=True, verbose_name='Loại hợp đồng')

    # Nghỉ việc
    resignation_letter = models.TextField(blank=True, verbose_name='Đơn xin nghỉ việc')
    termination_review = models.TextField(blank=True, verbose_name='Đánh giá ngừng việc')

    # Trạng thái
    # status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='probation', verbose_name='Trạng thái')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='active')

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # Mã nhân viên
    employee_code = models.CharField(max_length=20, unique=True, blank=True, verbose_name='Mã nhân viên')

    def generate_employee_code(self):
        branch = self.branch
        if not branch or not branch.code:
            return None
        year = datetime.now().year
        prefix = f"{branch.code}{year}"
        # Lấy số thứ tự lớn nhất hiện tại
        last = Employee.objects.filter(
            employee_code__startswith=prefix
        ).order_by('-employee_code').first()
        if last and last.employee_code:
            try:
                last_num = int(last.employee_code[-3:])
                new_num = last_num + 1
            except (ValueError, IndexError):
                new_num = 1
        else:
            new_num = 1
        return f"{prefix}{str(new_num).zfill(3)}"

    def save(self, *args, **kwargs):
        if not self.employee_code:
            self.employee_code = self.generate_employee_code()
        super().save(*args, **kwargs)

    def __str__(self):
        return self.full_name

    class Meta:
        verbose_name = 'Nhân viên'
        ordering = ['-created_at']


class ResignationRequest(models.Model):
    RESIGNATION_TYPE_CHOICES = [
        ('voluntary', 'Tự nguyện'),
        ('contract_end', 'Hết hợp đồng'),
        ('terminated', 'Sa thải'),
    ]

    STATUS_CHOICES = [
        ('pending', 'Mới nhận đơn'),
        ('manager_approved', 'Quản lý trực tiếp đã duyệt'),
        ('hr_approved', 'TP Nhân sự đã duyệt'),
        ('checklist', 'Đang thực hiện checklist'),
        ('director_approved', 'Giám đốc đã duyệt'),
        ('decision_issued', 'Đã ra quyết định'),
        ('completed', 'Đã đóng hồ sơ'),
        ('rejected', 'Từ chối'),
    ]

    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, verbose_name='Nhân viên')
    resignation_type = models.CharField(max_length=20, choices=RESIGNATION_TYPE_CHOICES, verbose_name='Loại nghỉ việc')
    submitted_date = models.DateField(verbose_name='Ngày nộp đơn')
    expected_last_date = models.DateField(verbose_name='Ngày nghỉ dự kiến')
    actual_last_date = models.DateField(null=True, blank=True, verbose_name='Ngày nghỉ thực tế')
    reason = models.TextField(verbose_name='Lý do nghỉ việc')
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='pending')

    # Người duyệt
    manager_note = models.TextField(blank=True, verbose_name='Ghi chú quản lý')
    hr_note = models.TextField(blank=True, verbose_name='Ghi chú TP Nhân sự')
    director_note = models.TextField(blank=True, verbose_name='Ghi chú Giám đốc')
    rejection_reason = models.TextField(blank=True, verbose_name='Lý do từ chối')

    # Checklist bàn giao công việc
    cl_handover_work = models.BooleanField(default=False, verbose_name='Bàn giao công việc')
    cl_handover_documents = models.BooleanField(default=False, verbose_name='Bàn giao tài liệu/hồ sơ')
    cl_handover_customers = models.BooleanField(default=False, verbose_name='Bàn giao khách hàng')

    # Checklist tài sản
    cl_handover_assets = models.BooleanField(default=False, verbose_name='Bàn giao tài sản')
    cl_return_id_card = models.BooleanField(default=False, verbose_name='Thu hồi thẻ nhân viên')
    cl_return_uniform = models.BooleanField(default=False, verbose_name='Thu hồi đồng phục')
    cl_return_key = models.BooleanField(default=False, verbose_name='Thu hồi chìa khóa/thẻ từ')

    # Checklist tài chính
    cl_clear_debt = models.BooleanField(default=False, verbose_name='Thanh toán công nợ')
    cl_final_salary = models.BooleanField(default=False, verbose_name='Chốt lương & phụ cấp')
    cl_return_advance = models.BooleanField(default=False, verbose_name='Hoàn trả tạm ứng')
    cl_severance_pay = models.BooleanField(default=False, verbose_name='Thanh toán trợ cấp thôi việc')

    # Checklist hành chính
    cl_deactivate_account = models.BooleanField(default=False, verbose_name='Xóa tài khoản hệ thống')
    cl_return_email = models.BooleanField(default=False, verbose_name='Thu hồi email công ty')
    cl_return_documents = models.BooleanField(default=False, verbose_name='Hoàn trả hồ sơ gốc cho NV')
    cl_issue_confirmation = models.BooleanField(default=False, verbose_name='Cấp xác nhận thôi việc')

    # Kết quả
    termination_review = models.TextField(blank=True, verbose_name='Đánh giá ngừng việc')
    note = models.TextField(blank=True, verbose_name='Ghi chú')

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.employee.full_name} - {self.get_status_display()}"

    class Meta:
        verbose_name = 'Đơn nghỉ việc'
        ordering = ['-created_at']

    @property
    def has_labor_contract(self):
        """Kiểm tra có hợp đồng lao động không"""
        if self.employee.contract_type:
            return self.employee.contract_type.name not in ['CTV', 'Thử việc']
        return False

    @property
    def checklist_progress(self):
        """Tính % hoàn thành checklist"""
        fields = [
            self.cl_handover_work, self.cl_handover_documents, self.cl_handover_customers,
            self.cl_handover_assets, self.cl_return_id_card, self.cl_return_uniform, self.cl_return_key,
            self.cl_clear_debt, self.cl_final_salary, self.cl_return_advance, self.cl_severance_pay,
            self.cl_deactivate_account, self.cl_return_email, self.cl_return_documents, self.cl_issue_confirmation,
        ]
        done = sum(1 for f in fields if f)
        return round(done / len(fields) * 100)


class EmployeeDiscipline(models.Model):
    VIOLATION_TYPE_CHOICES = [
        ('late', 'Đi trễ / Về sớm'),
        ('absence', 'Vắng mặt không phép'),
        ('behavior', 'Thái độ / Hành vi'),
        ('quality', 'Chất lượng công việc'),
        ('policy', 'Vi phạm nội quy'),
        ('other', 'Khác'),
    ]
    PENALTY_CHOICES = [
        ('warning_verbal', 'Nhắc nhở miệng'),
        ('warning_written', 'Cảnh cáo bằng văn bản'),
        ('salary_deduction', 'Phạt trừ lương'),
        ('suspension', 'Đình chỉ công tác'),
        ('termination', 'Buộc thôi việc'),
    ]

    employee = models.ForeignKey(
        Employee, on_delete=models.CASCADE,
        related_name='disciplines', verbose_name='Nhân viên'
    )
    violation_type = models.CharField(
        max_length=20, choices=VIOLATION_TYPE_CHOICES, verbose_name='Loại vi phạm'
    )
    title = models.CharField(max_length=200, verbose_name='Tiêu đề')
    date = models.DateField(verbose_name='Ngày vi phạm')
    description = models.TextField(blank=True, verbose_name='Mô tả chi tiết')
    penalty = models.CharField(
        max_length=20, choices=PENALTY_CHOICES, verbose_name='Hình thức xử lý'
    )
    issued_by = models.CharField(max_length=200, blank=True, verbose_name='Người/Bộ phận xử lý')
    note = models.TextField(blank=True, verbose_name='Ghi chú')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.employee.full_name} - {self.title}"

    class Meta:
        verbose_name = 'Kỷ luật / Vi phạm'
        ordering = ['-date']


class EmployeeAchievement(models.Model):
    ACHIEVEMENT_TYPE_CHOICES = [
        ('reward', 'Khen thưởng'),
        ('certificate', 'Bằng khen/Chứng nhận'),
        ('promotion', 'Thăng chức'),
        ('bonus', 'Thưởng hiệu suất'),
        ('other', 'Khác'),
    ]

    employee = models.ForeignKey(
        Employee, on_delete=models.CASCADE,
        related_name='achievements', verbose_name='Nhân viên'
    )
    achievement_type = models.CharField(
        max_length=20, choices=ACHIEVEMENT_TYPE_CHOICES, verbose_name='Loại thành tích'
    )
    title = models.CharField(max_length=200, verbose_name='Tiêu đề')
    date = models.DateField(verbose_name='Ngày/Thời điểm')
    description = models.TextField(blank=True, verbose_name='Mô tả chi tiết')
    issued_by = models.CharField(max_length=200, blank=True, verbose_name='Đơn vị công nhận')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.employee.full_name} - {self.title}"

    class Meta:
        verbose_name = 'Thành tích'
        ordering = ['-date']


class EmployeeDocument(models.Model):
    DOC_TYPE_CHOICES = [
        ('cccd', 'CMND/CCCD'),
        ('contract', 'Hợp đồng lao động'),
        ('degree', 'Bằng cấp/Chứng chỉ'),
        ('household', 'Sổ hộ khẩu'),
        ('photo', 'Ảnh thẻ'),
        ('health', 'Giấy khám sức khỏe'),
        ('other', 'Khác'),
    ]

    employee = models.ForeignKey(
        Employee, on_delete=models.CASCADE,
        related_name='documents', verbose_name='Nhân viên'
    )
    doc_type = models.CharField(
        max_length=20, choices=DOC_TYPE_CHOICES, verbose_name='Loại tài liệu'
    )
    name = models.CharField(max_length=200, verbose_name='Tên tài liệu')
    file = models.FileField(upload_to='employee_docs/%Y/%m/', verbose_name='File')
    note = models.TextField(blank=True, verbose_name='Ghi chú')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.employee.full_name} - {self.name}"

    class Meta:
        verbose_name = 'Hồ sơ tài liệu'
        ordering = ['-created_at']


class TransferHistory(models.Model):
    employee = models.ForeignKey(
        Employee, on_delete=models.CASCADE,
        related_name='transfer_histories', verbose_name='Nhân viên'
    )

    # Thông tin cũ
    old_position = models.ForeignKey(
        'master_data.Position', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='old_transfers', verbose_name='Chức vụ cũ'
    )
    old_department = models.ForeignKey(
        'master_data.Department', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='old_transfers', verbose_name='Bộ phận cũ'
    )
    old_branch = models.ForeignKey(
        'master_data.Branch', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='old_transfers', verbose_name='Chi nhánh cũ'
    )

    # Thông tin mới
    new_position = models.ForeignKey(
        'master_data.Position', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='new_transfers', verbose_name='Chức vụ mới'
    )
    new_department = models.ForeignKey(
        'master_data.Department', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='new_transfers', verbose_name='Bộ phận mới'
    )
    new_branch = models.ForeignKey(
        'master_data.Branch', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='new_transfers', verbose_name='Chi nhánh mới'
    )

    effective_date = models.DateField(verbose_name='Ngày hiệu lực')
    decision_number = models.CharField(max_length=50, blank=True, verbose_name='Số quyết định')
    reason = models.TextField(blank=True, verbose_name='Lý do điều chuyển')
    note = models.TextField(blank=True, verbose_name='Ghi chú')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.employee.full_name} - {self.effective_date}"

    class Meta:
        verbose_name = 'Lịch sử điều chuyển'
        ordering = ['-created_at']


class ContractHistory(models.Model):
    RESULT_CHOICES = [
        ('renewed', 'Gia hạn/Chuyển HĐ'),
        ('terminated', 'Không gia hạn'),
    ]

    employee = models.ForeignKey(Employee, on_delete=models.CASCADE, 
        related_name='contract_histories',
        verbose_name='Nhân viên')
    old_contract_type = models.ForeignKey(
        'master_data.ContractType', on_delete=models.SET_NULL, 
        null=True, related_name='old_contracts',
        verbose_name='Loại HĐ cũ'
    )
    new_contract_type = models.ForeignKey(
        'master_data.ContractType', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='new_contracts',
        verbose_name='Loại HĐ mới'
    )
    old_start_date = models.DateField(verbose_name='Ngày bắt đầu cũ')
    new_start_date = models.DateField(null=True, blank=True, verbose_name='Ngày bắt đầu mới')
    result = models.CharField(max_length=20, choices=RESULT_CHOICES, verbose_name='Kết quả đánh giá')
    note = models.TextField(blank=True, verbose_name='Ghi chú')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.employee.full_name} - {self.get_result_display()}"

    class Meta:
        verbose_name = 'Lịch sử hợp đồng'
        ordering = ['-created_at']

