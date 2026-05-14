from django.contrib.auth.models import AbstractUser
from django.db import models

class CustomUser(AbstractUser):
    ROLE_CHOICES = [
        ('admin', 'Admin'),
        ('hr', 'Nhân sự'),
        ('employee', 'Nhân viên'),
    ]
    
    role = models.CharField(max_length=20, choices=ROLE_CHOICES, default='employee')
    
    employee = models.OneToOneField(
        'employees.Employee',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='user_account',
        verbose_name='Nhân viên'
    )

    def __str__(self):
        return f"{self.username} ({self.get_role_display()})"