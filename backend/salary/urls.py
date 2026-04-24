from rest_framework.routers import DefaultRouter
from .views import (
    SalaryStructureViewSet, SalarySectionViewSet,
    SalaryItemViewSet, EmployeeSalaryAssignmentViewSet,
    PayrollViewSet, PayrollItemValueViewSet,
)

router = DefaultRouter()
router.register('structures',   SalaryStructureViewSet,          basename='salary-structure')
router.register('sections',     SalarySectionViewSet,            basename='salary-section')
router.register('items',        SalaryItemViewSet,               basename='salary-item')
router.register('assignments',  EmployeeSalaryAssignmentViewSet, basename='salary-assignment')
router.register('payrolls',     PayrollViewSet,                  basename='payroll')
router.register('payroll-items', PayrollItemValueViewSet,        basename='payroll-item')

urlpatterns = router.urls
