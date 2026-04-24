from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'categories', views.SupplyCategoryViewSet)
router.register(r'stocks', views.SupplyStockViewSet)
router.register(r'imports', views.SupplyImportViewSet)
router.register(r'exports', views.SupplyExportViewSet)

urlpatterns = [
    path('', include(router.urls)),
]