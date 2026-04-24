from django.db import models
from master_data.models import Branch, Position

class Candidate(models.Model):
    STATUS_CHOICES = [
        ('new', 'Mới tạo'),
        ('valid', 'Hồ sơ hợp lệ'),
        ('invalid', 'Hồ sơ không hợp lệ'),
        ('contacted', 'Đã liên hệ - đồng ý PV'),
        ('rejected_contact', 'Đã liên hệ - từ chối PV'),
        ('scheduled', 'Đã có lịch phỏng vấn'),
        ('interviewed', 'Đã phỏng vấn - đạt'),
        ('failed', 'Đã phỏng vấn - không đạt'),
        ('offered', 'Đã liên hệ offer'),
        ('accepted', 'Đồng ý nhận việc'),
        ('declined', 'Từ chối nhận việc'),
        ('onboarded', 'Đã nhận việc - chờ nhập hồ sơ'),
    ]

    GENDER_CHOICES = [
        ('male', 'Nam'),
        ('female', 'Nữ'),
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

    # Thông tin ứng tuyển
    branch = models.ForeignKey(Branch, on_delete=models.SET_NULL, null=True, verbose_name='Nơi ứng tuyển')
    position = models.ForeignKey(Position, on_delete=models.SET_NULL, null=True, verbose_name='Vị trí ứng tuyển')
    source = models.CharField(max_length=50, choices=SOURCE_CHOICES, verbose_name='Nguồn ứng tuyển')

    # Thông tin cá nhân
    full_name = models.CharField(max_length=100, verbose_name='Họ tên')
    gender = models.CharField(max_length=10, choices=GENDER_CHOICES, verbose_name='Giới tính')
    birth_date = models.DateField(verbose_name='Ngày sinh')
    current_address = models.TextField(verbose_name='Nơi ở hiện tại')
    education = models.CharField(max_length=20, choices=EDUCATION_CHOICES, verbose_name='Trình độ văn hóa')
    phone = models.CharField(max_length=15, verbose_name='Số điện thoại')
    email = models.EmailField(blank=True, null=True, verbose_name='Email')

    # Trạng thái & tracking
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default='new', verbose_name='Trạng thái')
    note = models.TextField(blank=True, verbose_name='Ghi chú')

    # Phỏng vấn
    interview_date = models.DateTimeField(null=True, blank=True, verbose_name='Ngày phỏng vấn')
    interview_result_note = models.TextField(blank=True, verbose_name='Lý do kết quả PV')

    # Nhận việc
    expected_start_date = models.DateField(null=True, blank=True, verbose_name='Ngày bắt đầu dự kiến')

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.full_name} - {self.position}"

    class Meta:
        verbose_name = 'Ứng viên'
        ordering = ['-created_at']
    
class Interview(models.Model):
    STATUS_CHOICES = [
        ('scheduled', 'Đã lên lịch'),
        ('done', 'Đã phỏng vấn'),
        ('cancelled', 'Đã hủy'),
        ('absent', 'Vắng mặt'),
    ]

    candidate = models.ForeignKey(Candidate, on_delete=models.CASCADE, verbose_name='Ứng viên')
    interview_date = models.DateTimeField(verbose_name='Ngày giờ phỏng vấn')
    interviewer = models.CharField(max_length=100, verbose_name='Người phụ trách')
    location = models.CharField(max_length=200, blank=True, verbose_name='Địa điểm')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='scheduled')
    result_note = models.TextField(blank=True, verbose_name='Kết quả / Ghi chú')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.candidate.full_name} - {self.interview_date}"

    class Meta:
        verbose_name = 'Lịch phỏng vấn'
        ordering = ['interview_date']