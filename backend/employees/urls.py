from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'employees', views.EmployeeViewSet)
router.register(r'resignations', views.ResignationViewSet)
router.register(r'contract-histories', views.ContractHistoryViewSet)
router.register(r'transfer-histories', views.TransferHistoryViewSet)
router.register(r'employee-documents', views.EmployeeDocumentViewSet)
router.register(r'achievements', views.EmployeeAchievementViewSet)
router.register(r'disciplines', views.EmployeeDisciplineViewSet)

urlpatterns = [
    path('', include(router.urls)),
]