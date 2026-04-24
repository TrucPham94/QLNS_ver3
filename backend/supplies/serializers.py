from rest_framework import serializers
from .models import SupplyCategory, SupplyStock, SupplyImport, SupplyExport

class SupplyCategorySerializer(serializers.ModelSerializer):
    unit_display = serializers.CharField(source='get_unit_display', read_only=True)
    stock_quantity = serializers.IntegerField(source='stock.quantity', read_only=True, default=0)
    is_low_stock = serializers.SerializerMethodField()

    class Meta:
        model = SupplyCategory
        fields = '__all__'
        read_only_fields = ['code']

    def get_is_low_stock(self, obj):
        try:
            return obj.stock.quantity <= obj.min_stock
        except:
            return True


class SupplyStockSerializer(serializers.ModelSerializer):
    item_name = serializers.CharField(source='item.name', read_only=True)
    item_code = serializers.CharField(source='item.code', read_only=True)
    unit_display = serializers.CharField(source='item.get_unit_display', read_only=True)
    min_stock = serializers.IntegerField(source='item.min_stock', read_only=True)

    class Meta:
        model = SupplyStock
        fields = '__all__'


class SupplyImportSerializer(serializers.ModelSerializer):
    item_name = serializers.CharField(source='item.name', read_only=True)
    item_code = serializers.CharField(source='item.code', read_only=True)
    unit_display = serializers.CharField(source='item.get_unit_display', read_only=True)
    total_price = serializers.SerializerMethodField()

    class Meta:
        model = SupplyImport
        fields = '__all__'

    def get_total_price(self, obj):
        return obj.quantity * obj.unit_price


class SupplyExportSerializer(serializers.ModelSerializer):
    item_name = serializers.CharField(source='item.name', read_only=True)
    item_code = serializers.CharField(source='item.code', read_only=True)
    unit_display = serializers.CharField(source='item.get_unit_display', read_only=True)
    employee_name = serializers.CharField(source='employee.full_name', read_only=True)
    employee_code = serializers.CharField(source='employee.employee_code', read_only=True)
    department_name = serializers.CharField(source='department.name', read_only=True)

    class Meta:
        model = SupplyExport
        fields = '__all__'