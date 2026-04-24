import io
import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment

from django.http import HttpResponse
from django.db import transaction

from rest_framework import viewsets, filters
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import AllowAny

from django.utils import timezone
from .models import (
    SalaryStructure, SalarySection, SalaryItem,
    EmployeeSalaryAssignment, Payroll, PayrollItemValue,
)
from .serializers import (
    SalaryStructureSerializer, SalaryStructureDetailSerializer,
    SalarySectionSerializer,
    SalaryItemSerializer,
    EmployeeSalaryAssignmentSerializer,
    PayrollSerializer, PayrollDetailSerializer,
    PayrollItemValueSerializer,
)


class SalaryStructureViewSet(viewsets.ModelViewSet):
    queryset           = SalaryStructure.objects.all()
    permission_classes = [AllowAny]
    filter_backends    = [filters.SearchFilter]
    search_fields      = ['name']

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return SalaryStructureDetailSerializer
        return SalaryStructureSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        is_active = self.request.query_params.get('is_active')
        if is_active is not None:
            queryset = queryset.filter(is_active=is_active.lower() == 'true')
        return queryset

    @action(detail=True, methods=['post'])
    def toggle_active(self, request, pk=None):
        structure = self.get_object()
        structure.is_active = not structure.is_active
        structure.save()
        status = 'kích hoạt' if structure.is_active else 'vô hiệu hóa'
        return Response({
            'message': f'Đã {status} cơ cấu lương "{structure.name}"',
            'is_active': structure.is_active,
        })


class SalarySectionViewSet(viewsets.ModelViewSet):
    queryset           = SalarySection.objects.select_related('structure').all()
    serializer_class   = SalarySectionSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = super().get_queryset()
        structure_id = self.request.query_params.get('structure')
        if structure_id:
            queryset = queryset.filter(structure_id=structure_id)
        return queryset.order_by('order')


class SalaryItemViewSet(viewsets.ModelViewSet):
    queryset           = SalaryItem.objects.select_related('section', 'parent').all()
    serializer_class   = SalaryItemSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = super().get_queryset()
        section_id = self.request.query_params.get('section')
        if section_id:
            queryset = queryset.filter(section_id=section_id)
        return queryset.order_by('order')


class EmployeeSalaryAssignmentViewSet(viewsets.ModelViewSet):
    queryset           = EmployeeSalaryAssignment.objects.select_related(
                            'employee__position', 'employee__department', 'structure'
                         ).all()
    serializer_class   = EmployeeSalaryAssignmentSerializer
    permission_classes = [AllowAny]
    filter_backends    = [filters.SearchFilter]
    search_fields      = ['employee__full_name', 'employee__employee_code']

    def get_queryset(self):
        queryset = super().get_queryset()
        employee_id  = self.request.query_params.get('employee')
        structure_id = self.request.query_params.get('structure')
        if employee_id:
            queryset = queryset.filter(employee_id=employee_id)
        if structure_id:
            queryset = queryset.filter(structure_id=structure_id)
        return queryset

    @action(detail=False, methods=['get'])
    def current(self, request):
        """Cơ cấu lương hiện tại của từng nhân viên (record mới nhất theo effective_date)"""
        employee_id = request.query_params.get('employee')
        if not employee_id:
            return Response({'error': 'Thiếu employee id'}, status=400)

        assignment = (
            EmployeeSalaryAssignment.objects
            .filter(employee_id=employee_id)
            .select_related('employee__position', 'employee__department', 'structure')
            .order_by('-effective_date')
            .first()
        )
        if not assignment:
            return Response({'detail': 'Chưa được gán cơ cấu lương'}, status=404)

        return Response(EmployeeSalaryAssignmentSerializer(assignment).data)


class PayrollViewSet(viewsets.ModelViewSet):
    queryset = Payroll.objects.select_related(
        'employee__position', 'employee__department', 'structure'
    ).all()
    permission_classes = [AllowAny]
    filter_backends    = [filters.SearchFilter]
    search_fields      = ['employee__full_name', 'employee__employee_code']

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return PayrollDetailSerializer
        return PayrollSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        params = self.request.query_params
        if params.get('employee'):
            queryset = queryset.filter(employee_id=params['employee'])
        if params.get('month'):
            queryset = queryset.filter(month=params['month'])
        if params.get('year'):
            queryset = queryset.filter(year=params['year'])
        if params.get('status'):
            queryset = queryset.filter(status=params['status'])
        if params.get('structure'):
            queryset = queryset.filter(structure_id=params['structure'])
        return queryset

    @action(detail=True, methods=['post'])
    def approve(self, request, pk=None):  # noqa: F841
        payroll = self.get_object()
        if payroll.status != 'draft':
            return Response({'error': 'Chỉ duyệt được bảng lương đang ở trạng thái Nháp'}, status=400)
        payroll.status      = 'approved'
        payroll.approved_by = request.data.get('approved_by', '')
        payroll.approved_at = timezone.now()
        payroll.save()
        return Response({'message': 'Đã duyệt bảng lương', 'status': 'approved'})

    @action(detail=False, methods=['get'])
    def generate_template(self, request):
        """
        Tạo file Excel mẫu để HR điền lương.
        Query params: structure (bắt buộc), month, year
        """
        structure_id = request.query_params.get('structure')
        month        = request.query_params.get('month', '')
        year         = request.query_params.get('year', '')

        if not structure_id:
            return Response({'error': 'Thiếu structure id'}, status=400)

        try:
            structure = SalaryStructure.objects.get(pk=structure_id)
        except SalaryStructure.DoesNotExist:
            return Response({'error': 'Không tìm thấy cơ cấu lương'}, status=404)

        # Lấy tất cả leaf items theo thứ tự section → item
        leaf_items = (
            SalaryItem.objects
            .filter(section__structure=structure, children__isnull=True)
            .select_related('section')
            .order_by('section__order', 'order')
        )

        # Nhân viên đang dùng cơ cấu này (lấy assignment mới nhất của mỗi NV)
        from employees.models import Employee
        from django.db.models import Subquery, OuterRef
        latest_assignment_ids = (
            EmployeeSalaryAssignment.objects
            .filter(employee=OuterRef('pk'))
            .order_by('-effective_date')
            .values('id')[:1]
        )
        employees = Employee.objects.filter(
            status='active',
            salary_assignments__id__in=Subquery(latest_assignment_ids),
            salary_assignments__structure=structure,
        ).select_related('position', 'department').order_by('employee_code')

        # --- Tạo workbook ---
        wb = openpyxl.Workbook()
        ws = wb.active
        ws.title = f"Bảng lương {month}-{year}"

        header_fill   = PatternFill("solid", fgColor="1F4E79")
        kpi_fill      = PatternFill("solid", fgColor="E2EFDA")
        header_font   = Font(bold=True, color="FFFFFF")
        kpi_font      = Font(bold=True, color="375623")
        center        = Alignment(horizontal="center", vertical="center", wrap_text=True)

        # --- Dòng tiêu đề cơ cấu ---
        ws.merge_cells(f"A1:B1")
        ws["A1"] = f"Cơ cấu: {structure.name}  |  Tháng: {month}/{year}"
        ws["A1"].font = Font(bold=True, size=12)

        # --- Dòng header ---
        headers     = ["Mã NV", "Họ tên"]
        col_mapping = []   # [(item_id, col_type)]  col_type: 'value' | 'actual' | 'bonus'

        for item in leaf_items:
            label = f"{item.section.code}.{item.code} {item.name}"
            if item.is_kpi:
                headers.append(f"{label}\nThực tế ({item.target_unit or '?'})")
                headers.append(f"{label}\nThưởng (VNĐ)")
                col_mapping.append((item.id, 'actual'))
                col_mapping.append((item.id, 'bonus'))
            else:
                headers.append(f"{label}\n(VNĐ)")
                col_mapping.append((item.id, 'value'))

        # Ghi header vào row 2
        for col_idx, header in enumerate(headers, start=1):
            cell = ws.cell(row=2, column=col_idx, value=header)
            cell.font      = header_font
            cell.fill      = header_fill
            cell.alignment = center
            ws.column_dimensions[cell.column_letter].width = 20

        # Tô màu xanh nhạt cho cột KPI actual
        for idx, (_, col_type) in enumerate(col_mapping, start=3):
            if col_type == 'actual':
                cell = ws.cell(row=2, column=idx)
                cell.fill = kpi_fill
                cell.font = kpi_font

        # --- Dòng dữ liệu nhân viên ---
        for row_idx, emp in enumerate(employees, start=3):
            ws.cell(row=row_idx, column=1, value=emp.employee_code)
            ws.cell(row=row_idx, column=2, value=emp.full_name)
            # Các cột dữ liệu để trống cho HR điền

        # Cố định 2 cột đầu khi scroll
        ws.freeze_panes = "C3"

        # --- Metadata sheet — để hệ thống đọc khi upload ---
        meta_ws = wb.create_sheet("_meta")
        meta_ws["A1"] = "structure_id"
        meta_ws["B1"] = structure_id
        meta_ws["A2"] = "month"
        meta_ws["B2"] = month
        meta_ws["A3"] = "year"
        meta_ws["B3"] = year
        # Map cột → item_id và loại
        meta_ws["A5"] = "col_index"
        meta_ws["B5"] = "item_id"
        meta_ws["C5"] = "col_type"
        for i, (item_id, col_type) in enumerate(col_mapping, start=6):
            meta_ws.cell(row=i, column=1, value=i - 6 + 3)   # col index (1-based, bắt đầu từ col 3)
            meta_ws.cell(row=i, column=2, value=item_id)
            meta_ws.cell(row=i, column=3, value=col_type)

        # --- Trả về file ---
        buffer = io.BytesIO()
        wb.save(buffer)
        buffer.seek(0)

        filename = f"bang_luong_{month}_{year}_{structure.name}.xlsx"
        response = HttpResponse(
            buffer.getvalue(),
            content_type='application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        )
        response['Content-Disposition'] = f'attachment; filename="{filename}"'
        return response

    @action(detail=False, methods=['post'])
    def upload(self, request):
        """
        Upload file Excel đã điền → tạo Payroll + PayrollItemValue.
        Trả về preview kết quả và danh sách lỗi nếu có.
        """
        file = request.FILES.get('file')
        if not file:
            return Response({'error': 'Thiếu file upload'}, status=400)

        try:
            wb = openpyxl.load_workbook(file, data_only=True)
        except Exception:
            return Response({'error': 'File không hợp lệ, vui lòng dùng file Excel (.xlsx)'}, status=400)

        # --- Đọc metadata ---
        if '_meta' not in wb.sheetnames:
            return Response({'error': 'File không đúng định dạng — thiếu sheet _meta'}, status=400)

        meta_ws = wb['_meta']
        structure_id = meta_ws['B1'].value
        month        = int(meta_ws['B2'].value)
        year         = int(meta_ws['B3'].value)

        try:
            structure = SalaryStructure.objects.get(pk=structure_id)
        except SalaryStructure.DoesNotExist:
            return Response({'error': 'Không tìm thấy cơ cấu lương trong file'}, status=400)

        # Đọc mapping cột
        col_map = {}   # col_index → {'item_id': x, 'col_type': 'actual'|'bonus'|'value'}
        for row in meta_ws.iter_rows(min_row=6, values_only=True):
            if row[0] is None:
                break
            col_map[int(row[0])] = {'item_id': int(row[1]), 'col_type': row[2]}

        # Preload SalaryItems
        item_ids  = {v['item_id'] for v in col_map.values()}
        items_by_id = {item.id: item for item in SalaryItem.objects.filter(id__in=item_ids)}

        # --- Đọc dữ liệu sheet chính ---
        ws      = wb.active
        errors  = []
        created = []

        from employees.models import Employee

        with transaction.atomic():
            for row_idx, row in enumerate(ws.iter_rows(min_row=3, values_only=True), start=3):
                emp_code = row[0]
                if not emp_code:
                    continue

                try:
                    employee = Employee.objects.get(employee_code=str(emp_code).strip())
                except Employee.DoesNotExist:
                    errors.append({'row': row_idx, 'error': f'Không tìm thấy nhân viên mã "{emp_code}"'})
                    continue

                # Tạo hoặc lấy Payroll
                payroll, _ = Payroll.objects.get_or_create(
                    employee=employee, month=month, year=year,
                    defaults={'structure': structure, 'status': 'draft'}
                )

                # Gom dữ liệu theo item_id trước khi lưu
                item_data = {}   # item_id → {'actual': x, 'bonus': x, 'value': x}
                for col_idx, meta in col_map.items():
                    cell_value = row[col_idx - 1]   # row là 0-based tuple
                    item_id    = meta['item_id']
                    col_type   = meta['col_type']
                    if item_id not in item_data:
                        item_data[item_id] = {}
                    item_data[item_id][col_type] = cell_value

                # Lưu PayrollItemValue
                for item_id, data in item_data.items():
                    salary_item = items_by_id.get(item_id)
                    if not salary_item:
                        continue

                    actual_value = data.get('actual')
                    value        = data.get('bonus') or data.get('value') or 0

                    PayrollItemValue.objects.update_or_create(
                        payroll=payroll,
                        salary_item=salary_item,
                        defaults={
                            'actual_value': actual_value,
                            'value': value or 0,
                        }
                    )

                created.append({
                    'employee_code': emp_code,
                    'employee_name': employee.full_name,
                    'payroll_id': payroll.id,
                })

        return Response({
            'message': f'Upload thành công {len(created)} nhân viên',
            'month': month,
            'year': year,
            'structure': structure.name,
            'created': created,
            'errors': errors,
        })

    @action(detail=True, methods=['post'])
    def mark_paid(self, _request, pk=None):  # noqa: F841
        payroll = self.get_object()
        if payroll.status != 'approved':
            return Response({'error': 'Chỉ đánh dấu đã thanh toán khi bảng lương đã được duyệt'}, status=400)
        payroll.status = 'paid'
        payroll.save()
        return Response({'message': 'Đã đánh dấu thanh toán', 'status': 'paid'})


class PayrollItemValueViewSet(viewsets.ModelViewSet):
    queryset           = PayrollItemValue.objects.select_related('salary_item', 'payroll').all()
    serializer_class   = PayrollItemValueSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        queryset = super().get_queryset()
        payroll_id = self.request.query_params.get('payroll')
        if payroll_id:
            queryset = queryset.filter(payroll_id=payroll_id)
        return queryset
