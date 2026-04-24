from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'categories', views.ToolCategoryViewSet)
router.register(r'tools', views.ToolViewSet)
router.register(r'transactions', views.ToolTransactionViewSet)

urlpatterns = [
    path('', include(router.urls)),
]