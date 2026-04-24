from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'branches', views.BranchViewSet)
router.register(r'departments', views.DepartmentViewSet)
router.register(r'positions', views.PositionViewSet)

router.register(r'contract-types', views.ContractTypeViewSet)
router.register(r'work-groups', views.WorkGroupViewSet)

router.register(r'holidays', views.HolidayViewSet)

urlpatterns = [
    path('', include(router.urls)),
]