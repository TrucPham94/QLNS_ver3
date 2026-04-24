from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

urlpatterns = [
    path('admin/', admin.site.urls),
    # Master Data
    path('api/master/', include('master_data.urls')),

    # Ung tuyen
    path('api/recruitment/', include('recruitment.urls')),
    
    # Nhan Vien 
    path('api/', include('employees.urls')),

    # Account
    path('api/accounts/', include('accounts.urls')),

    # Supplies/ Tools
    path('api/supplies/', include('supplies.urls')),
    path('api/tools/', include('tools.urls')),

    # Isnsurance
    path('api/insurance/', include('insurance.urls')),

    # Salary
    path('api/salary/', include('salary.urls')),
] + static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)