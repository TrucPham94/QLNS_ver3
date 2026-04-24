import { useEffect, useState } from "react";
import {
  Table,
  Tag,
  Card,
  Row,
  Col,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Space,
  Popconfirm,
  message,
  Tabs,
  Alert,
} from "antd";
import {
  PlusOutlined,
  ImportOutlined,
  ExportOutlined,
  WarningOutlined,
  SearchOutlined,
  ClearOutlined,
  DownloadOutlined,
  HistoryOutlined,
} from "@ant-design/icons";
import api from "../../api/axiosConfig";
import dayjs from "dayjs";
import * as XLSX from "xlsx";

const { RangePicker } = DatePicker;

export default function SupplyPage() {
  const [categories, setCategories] = useState([]);
  const [imports, setImports] = useState([]);
  const [exports, setExports] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);

  const [categoryModal, setCategoryModal] = useState(false);
  const [importModal, setImportModal] = useState(false);
  const [exportModal, setExportModal] = useState(false);
  const [historyModal, setHistoryModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);

  const [importFilters, setImportFilters] = useState({
    search: "",
    dateRange: null,
  });
  const [exportFilters, setExportFilters] = useState({
    search: "",
    dateRange: null,
    employee: null,
    department: null,
  });

  const [categoryForm] = Form.useForm();
  const [importForm] = Form.useForm();
  const [exportForm] = Form.useForm();

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [catRes, impRes, expRes, statsRes, empRes, deptRes] =
        await Promise.all([
          api.get("/supplies/categories/"),
          api.get("/supplies/imports/"),
          api.get("/supplies/exports/"),
          api.get("/supplies/categories/statistics/"),
          api.get("/employees/?status=active"),
          api.get("/master/departments/"),
        ]);
      setCategories(catRes.data);
      setImports(impRes.data);
      setExports(expRes.data);
      setStats(statsRes.data);
      setEmployees(empRes.data);
      setDepartments(deptRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  // Filter imports
  const filteredImports = imports.filter((i) => {
    if (
      importFilters.search &&
      !i.item_name
        ?.toLowerCase()
        .includes(importFilters.search.toLowerCase()) &&
      !i.item_code?.toLowerCase().includes(importFilters.search.toLowerCase())
    )
      return false;
    if (importFilters.dateRange?.[0] && importFilters.dateRange?.[1]) {
      const date = dayjs(i.import_date);
      if (date.isBefore(importFilters.dateRange[0].startOf("day")))
        return false;
      if (date.isAfter(importFilters.dateRange[1].endOf("day"))) return false;
    }
    return true;
  });

  // Filter exports
  const filteredExports = exports.filter((e) => {
    if (
      exportFilters.search &&
      !e.item_name
        ?.toLowerCase()
        .includes(exportFilters.search.toLowerCase()) &&
      !e.item_code?.toLowerCase().includes(exportFilters.search.toLowerCase())
    )
      return false;
    if (exportFilters.employee && e.employee !== exportFilters.employee)
      return false;
    if (exportFilters.department && e.department !== exportFilters.department)
      return false;
    if (exportFilters.dateRange?.[0] && exportFilters.dateRange?.[1]) {
      const date = dayjs(e.export_date);
      if (date.isBefore(exportFilters.dateRange[0].startOf("day")))
        return false;
      if (date.isAfter(exportFilters.dateRange[1].endOf("day"))) return false;
    }
    return true;
  });

  // Category CRUD
  const handleOpenCategory = (record = null) => {
    setEditingCategory(record);
    categoryForm.setFieldsValue(
      record || { unit: "cai", min_stock: 5, is_active: true },
    );
    setCategoryModal(true);
  };

  const handleSaveCategory = async (values) => {
    try {
      if (editingCategory) {
        await api.put(`/supplies/categories/${editingCategory.id}/`, values);
        message.success("Cập nhật thành công!");
      } else {
        await api.post("/supplies/categories/", values);
        message.success("Thêm thành công!");
      }
      setCategoryModal(false);
      fetchAll();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await api.delete(`/supplies/categories/${id}/`);
      message.success("Đã xóa!");
      fetchAll();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  // Import
  const handleImport = async (values) => {
    try {
      await api.post("/supplies/imports/", {
        ...values,
        import_date: values.import_date?.format("YYYY-MM-DD"),
      });
      message.success("Nhập kho thành công!");
      setImportModal(false);
      fetchAll();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  // Export
  const handleExport = async (values) => {
    try {
      await api.post("/supplies/exports/", {
        ...values,
        export_date: values.export_date?.format("YYYY-MM-DD"),
      });
      message.success("Cấp phát thành công!");
      setExportModal(false);
      fetchAll();
    } catch (err) {
      message.error(err.response?.data?.error || "Có lỗi xảy ra!");
    }
  };

  // Lịch sử theo VPP
  const handleViewHistory = (record) => {
    setSelectedItem(record);
    setHistoryModal(true);
  };

  const itemImports = selectedItem
    ? imports.filter((i) => i.item === selectedItem.id)
    : [];
  const itemExports = selectedItem
    ? exports.filter((e) => e.item === selectedItem.id)
    : [];

  // Xuất Excel tồn kho
  const handleExportStock = () => {
    const data = categories.map((c) => ({
      "Mã VPP": c.code,
      "Tên VPP": c.name,
      "Đơn vị": c.unit_display,
      "Tồn kho": c.stock_quantity ?? 0,
      "Tồn tối thiểu": c.min_stock,
      "Trạng thái tồn":
        (c.stock_quantity ?? 0) <= c.min_stock ? "Thấp" : "Bình thường",
      "Trạng thái": c.is_active ? "Đang dùng" : "Ngừng dùng",
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    ws["!cols"] = Object.keys(data[0] || {}).map(() => ({ wch: 20 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Tồn kho VPP");
    XLSX.writeFile(wb, `ton_kho_vpp_${dayjs().format("DDMMYYYY")}.xlsx`);
  };

  // Xuất Excel nhập kho
  const handleExportImportExcel = () => {
    const data = filteredImports.map((i) => ({
      "Mã VPP": i.item_code,
      "Tên VPP": i.item_name,
      "Số lượng": i.quantity,
      "Đơn vị": i.unit_display,
      "Đơn giá": Number(i.unit_price).toLocaleString("vi-VN"),
      "Thành tiền": Number(i.total_price).toLocaleString("vi-VN"),
      "Ngày nhập": dayjs(i.import_date).format("DD/MM/YYYY"),
      "Ghi chú": i.note || "",
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    ws["!cols"] = Object.keys(data[0] || {}).map(() => ({ wch: 20 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Nhập kho VPP");
    XLSX.writeFile(wb, `nhap_kho_vpp_${dayjs().format("DDMMYYYY")}.xlsx`);
  };

  // Xuất Excel cấp phát
  const handleExportExportExcel = () => {
    const data = filteredExports.map((e) => ({
      "Mã VPP": e.item_code,
      "Tên VPP": e.item_name,
      "Số lượng": e.quantity,
      "Đơn vị": e.unit_display,
      "Nhân viên nhận": e.employee_name
        ? `${e.employee_name} (${e.employee_code})`
        : "---",
      "Bộ phận nhận": e.department_name || "---",
      "Ngày cấp": dayjs(e.export_date).format("DD/MM/YYYY"),
      "Ghi chú": e.note || "",
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    ws["!cols"] = Object.keys(data[0] || {}).map(() => ({ wch: 20 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Cấp phát VPP");
    XLSX.writeFile(wb, `cap_phat_vpp_${dayjs().format("DDMMYYYY")}.xlsx`);
  };

  const statCards = [
    { label: "Tổng loại VPP", value: stats.total_items || 0, color: "#1677ff" },
    { label: "Tồn kho thấp", value: stats.low_stock || 0, color: "#ff4d4f" },
    { label: "Tổng đã nhập", value: stats.total_import || 0, color: "#52c41a" },
    { label: "Tổng đã cấp", value: stats.total_export || 0, color: "#fa8c16" },
  ];

  const lowStockItems = categories.filter((c) => c.is_low_stock);

  const categoryColumns = [
    {
      title: "Mã VPP",
      dataIndex: "code",
      render: (code) => <Tag color="blue">{code}</Tag>,
    },
    {
      title: "Tên VPP",
      dataIndex: "name",
      render: (n) => <strong>{n}</strong>,
    },
    { title: "Đơn vị", dataIndex: "unit_display" },
    {
      title: "Tồn kho",
      dataIndex: "stock_quantity",
      render: (qty, record) => (
        <Tag color={(qty ?? 0) <= record.min_stock ? "red" : "green"}>
          {qty ?? 0} {record.unit_display}
        </Tag>
      ),
    },
    { title: "Tồn tối thiểu", dataIndex: "min_stock" },
    {
      title: "Trạng thái",
      dataIndex: "is_active",
      render: (v) =>
        v ? (
          <Tag color="green">Đang dùng</Tag>
        ) : (
          <Tag color="default">Ngừng dùng</Tag>
        ),
    },
    {
      title: "Hành động",
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<HistoryOutlined />}
            onClick={() => handleViewHistory(record)}
          >
            Lịch sử
          </Button>
          <Button size="small" onClick={() => handleOpenCategory(record)}>
            Sửa
          </Button>
          <Popconfirm
            title="Xác nhận xóa?"
            onConfirm={() => handleDeleteCategory(record.id)}
          >
            <Button size="small" danger>
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const importColumns = [
    {
      title: "Mã VPP",
      dataIndex: "item_code",
      render: (code) => <Tag color="blue">{code}</Tag>,
    },
    {
      title: "Tên VPP",
      dataIndex: "item_name",
      render: (n) => <strong>{n}</strong>,
    },
    {
      title: "Số lượng",
      dataIndex: "quantity",
      render: (qty, record) => `${qty} ${record.unit_display}`,
    },
    {
      title: "Đơn giá",
      dataIndex: "unit_price",
      render: (p) => `${Number(p).toLocaleString("vi-VN")} đ`,
    },
    {
      title: "Thành tiền",
      dataIndex: "total_price",
      render: (p) => `${Number(p).toLocaleString("vi-VN")} đ`,
    },
    {
      title: "Ngày nhập",
      dataIndex: "import_date",
      render: (d) => dayjs(d).format("DD/MM/YYYY"),
    },
    { title: "Ghi chú", dataIndex: "note", render: (n) => n || "---" },
  ];

  const exportColumns = [
    {
      title: "Mã VPP",
      dataIndex: "item_code",
      render: (code) => <Tag color="blue">{code}</Tag>,
    },
    {
      title: "Tên VPP",
      dataIndex: "item_name",
      render: (n) => <strong>{n}</strong>,
    },
    {
      title: "Số lượng",
      dataIndex: "quantity",
      render: (qty, record) => `${qty} ${record.unit_display}`,
    },
    {
      title: "Người nhận",
      render: (_, record) =>
        record.employee_name
          ? `${record.employee_name} (${record.employee_code})`
          : record.department_name || "---",
    },
    {
      title: "Ngày cấp",
      dataIndex: "export_date",
      render: (d) => dayjs(d).format("DD/MM/YYYY"),
    },
    { title: "Ghi chú", dataIndex: "note", render: (n) => n || "---" },
  ];

  const historyImportColumns = [
    {
      title: "Ngày nhập",
      dataIndex: "import_date",
      render: (d) => dayjs(d).format("DD/MM/YYYY"),
    },
    {
      title: "Số lượng",
      dataIndex: "quantity",
      render: (qty, record) => `+${qty} ${record.unit_display}`,
    },
    {
      title: "Đơn giá",
      dataIndex: "unit_price",
      render: (p) => `${Number(p).toLocaleString("vi-VN")} đ`,
    },
    {
      title: "Thành tiền",
      dataIndex: "total_price",
      render: (p) => `${Number(p).toLocaleString("vi-VN")} đ`,
    },
    { title: "Ghi chú", dataIndex: "note", render: (n) => n || "---" },
  ];

  const historyExportColumns = [
    {
      title: "Ngày cấp",
      dataIndex: "export_date",
      render: (d) => dayjs(d).format("DD/MM/YYYY"),
    },
    {
      title: "Số lượng",
      dataIndex: "quantity",
      render: (qty, record) => `-${qty} ${record.unit_display}`,
    },
    {
      title: "Người nhận",
      render: (_, record) =>
        record.employee_name
          ? `${record.employee_name} (${record.employee_code})`
          : record.department_name || "---",
    },
    { title: "Ghi chú", dataIndex: "note", render: (n) => n || "---" },
  ];

  const tabItems = [
    {
      key: "stock",
      label: "📦 Tồn kho",
      children: (
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 16,
            }}
          >
            <Space>
              <Button icon={<DownloadOutlined />} onClick={handleExportStock}>
                Xuất Excel
              </Button>
            </Space>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => handleOpenCategory()}
            >
              Thêm VPP
            </Button>
          </div>
          <Table
            columns={categoryColumns}
            dataSource={categories}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 10 }}
          />
        </div>
      ),
    },
    {
      key: "import",
      label: "📥 Nhập kho",
      children: (
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 16,
            }}
          >
            <Space wrap>
              <Input
                placeholder="Tìm mã, tên VPP..."
                prefix={<SearchOutlined />}
                style={{ width: 200 }}
                value={importFilters.search}
                onChange={(e) =>
                  setImportFilters((prev) => ({
                    ...prev,
                    search: e.target.value,
                  }))
                }
              />
              <RangePicker
                value={importFilters.dateRange}
                onChange={(v) =>
                  setImportFilters((prev) => ({ ...prev, dateRange: v }))
                }
                format="DD/MM/YYYY"
                placeholder={["Từ ngày", "Đến ngày"]}
              />
              <Button
                icon={<ClearOutlined />}
                onClick={() =>
                  setImportFilters({ search: "", dateRange: null })
                }
              >
                Xóa filter
              </Button>
              <Button
                icon={<DownloadOutlined />}
                onClick={handleExportImportExcel}
              >
                Xuất Excel
              </Button>
            </Space>
            <Button
              type="primary"
              icon={<ImportOutlined />}
              onClick={() => {
                importForm.resetFields();
                setImportModal(true);
              }}
            >
              Nhập kho
            </Button>
          </div>
          <Table
            columns={importColumns}
            dataSource={filteredImports}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 10 }}
          />
        </div>
      ),
    },
    {
      key: "export",
      label: "📤 Cấp phát",
      children: (
        <div>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 16,
            }}
          >
            <Space wrap>
              <Input
                placeholder="Tìm mã, tên VPP..."
                prefix={<SearchOutlined />}
                style={{ width: 200 }}
                value={exportFilters.search}
                onChange={(e) =>
                  setExportFilters((prev) => ({
                    ...prev,
                    search: e.target.value,
                  }))
                }
              />
              <RangePicker
                value={exportFilters.dateRange}
                onChange={(v) =>
                  setExportFilters((prev) => ({ ...prev, dateRange: v }))
                }
                format="DD/MM/YYYY"
                placeholder={["Từ ngày", "Đến ngày"]}
              />
              <Select
                placeholder="Nhân viên"
                allowClear
                style={{ width: 180 }}
                value={exportFilters.employee}
                onChange={(v) =>
                  setExportFilters((prev) => ({ ...prev, employee: v }))
                }
                showSearch
                filterOption={(input, option) =>
                  option.label.toLowerCase().includes(input.toLowerCase())
                }
                options={employees.map((e) => ({
                  value: e.id,
                  label: `${e.employee_code} - ${e.full_name}`,
                }))}
              />
              <Select
                placeholder="Bộ phận"
                allowClear
                style={{ width: 160 }}
                value={exportFilters.department}
                onChange={(v) =>
                  setExportFilters((prev) => ({ ...prev, department: v }))
                }
                options={departments.map((d) => ({
                  value: d.id,
                  label: d.name,
                }))}
              />
              <Button
                icon={<ClearOutlined />}
                onClick={() =>
                  setExportFilters({
                    search: "",
                    dateRange: null,
                    employee: null,
                    department: null,
                  })
                }
              >
                Xóa filter
              </Button>
              <Button
                icon={<DownloadOutlined />}
                onClick={handleExportExportExcel}
              >
                Xuất Excel
              </Button>
            </Space>
            <Button
              type="primary"
              icon={<ExportOutlined />}
              onClick={() => {
                exportForm.resetFields();
                setExportModal(true);
              }}
            >
              Cấp phát
            </Button>
          </div>
          <Table
            columns={exportColumns}
            dataSource={filteredExports}
            rowKey="id"
            loading={loading}
            pagination={{ pageSize: 10 }}
          />
        </div>
      ),
    },
  ];

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>🖊️ Quản lý Văn phòng phẩm</h2>

      {/* Stat Cards */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        {statCards.map((card, i) => (
          <Col span={6} key={i}>
            <Card size="small" style={{ borderTop: `3px solid ${card.color}` }}>
              <div
                style={{ fontSize: 24, fontWeight: "bold", color: card.color }}
              >
                {card.value}
              </div>
              <div style={{ color: "#8c8c8c", fontSize: 13 }}>{card.label}</div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Cảnh báo */}
      {lowStockItems.length > 0 && (
        <Alert
          icon={<WarningOutlined />}
          message={`⚠️ Có ${lowStockItems.length} loại VPP tồn kho thấp: ${lowStockItems.map((i) => i.name).join(", ")}`}
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      {/* Tabs */}
      <Card>
        <Tabs items={tabItems} defaultActiveKey="stock" />
      </Card>

      {/* Modal thêm/sửa VPP */}
      <Modal
        title={editingCategory ? "Sửa VPP" : "Thêm VPP mới"}
        open={categoryModal}
        onCancel={() => setCategoryModal(false)}
        onOk={() => categoryForm.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form
          form={categoryForm}
          layout="vertical"
          onFinish={handleSaveCategory}
        >
          <Form.Item
            name="name"
            label="Tên VPP"
            rules={[{ required: true, message: "Nhập tên VPP!" }]}
          >
            <Input placeholder="VD: Bút bi, Giấy A4..." />
          </Form.Item>
          <Form.Item
            name="unit"
            label="Đơn vị tính"
            rules={[{ required: true, message: "Chọn đơn vị!" }]}
          >
            <Select
              options={[
                { value: "cai", label: "Cái" },
                { value: "hop", label: "Hộp" },
                { value: "tap", label: "Tập" },
                { value: "cuon", label: "Cuộn" },
                { value: "chiec", label: "Chiếc" },
                { value: "bo", label: "Bộ" },
                { value: "goi", label: "Gói" },
                { value: "lit", label: "Lít" },
                { value: "kg", label: "Kg" },
                { value: "khac", label: "Khác" },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="min_stock"
            label="Tồn kho tối thiểu"
            help="Cảnh báo khi tồn kho ≤ mức này"
          >
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="description" label="Mô tả">
            <Input.TextArea rows={2} placeholder="Mô tả thêm..." />
          </Form.Item>
          <Form.Item name="is_active" label="Trạng thái" initialValue={true}>
            <Select
              options={[
                { value: true, label: "Đang sử dụng" },
                { value: false, label: "Ngừng sử dụng" },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal nhập kho */}
      <Modal
        title="Nhập kho VPP"
        open={importModal}
        onCancel={() => setImportModal(false)}
        onOk={() => importForm.submit()}
        okText="Xác nhận"
        cancelText="Hủy"
      >
        <Form form={importForm} layout="vertical" onFinish={handleImport}>
          <Form.Item
            name="item"
            label="VPP"
            rules={[{ required: true, message: "Chọn VPP!" }]}
          >
            <Select
              showSearch
              placeholder="Chọn VPP"
              filterOption={(input, option) =>
                option.label.toLowerCase().includes(input.toLowerCase())
              }
              options={categories
                .filter((c) => c.is_active)
                .map((c) => ({
                  value: c.id,
                  label: `${c.code} - ${c.name}`,
                }))}
            />
          </Form.Item>
          <Form.Item
            name="quantity"
            label="Số lượng nhập"
            rules={[{ required: true, message: "Nhập số lượng!" }]}
          >
            <InputNumber min={1} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="unit_price" label="Đơn giá (VNĐ)">
            <InputNumber
              min={0}
              style={{ width: "100%" }}
              formatter={(v) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")}
              parser={(v) => v.replace(/,/g, "")}
            />
          </Form.Item>
          <Form.Item
            name="import_date"
            label="Ngày nhập"
            rules={[{ required: true, message: "Chọn ngày!" }]}
            initialValue={dayjs()}
          >
            <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="note" label="Ghi chú">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal cấp phát */}
      <Modal
        title="Cấp phát VPP"
        open={exportModal}
        onCancel={() => setExportModal(false)}
        onOk={() => exportForm.submit()}
        okText="Xác nhận"
        cancelText="Hủy"
      >
        <Form form={exportForm} layout="vertical" onFinish={handleExport}>
          <Form.Item
            name="item"
            label="VPP"
            rules={[{ required: true, message: "Chọn VPP!" }]}
          >
            <Select
              showSearch
              placeholder="Chọn VPP"
              filterOption={(input, option) =>
                option.label.toLowerCase().includes(input.toLowerCase())
              }
              options={categories
                .filter((c) => c.is_active && (c.stock_quantity ?? 0) > 0)
                .map((c) => ({
                  value: c.id,
                  label: `${c.code} - ${c.name} (còn ${c.stock_quantity ?? 0} ${c.unit_display})`,
                }))}
            />
          </Form.Item>
          <Form.Item
            name="quantity"
            label="Số lượng cấp"
            rules={[{ required: true, message: "Nhập số lượng!" }]}
          >
            <InputNumber min={1} style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="employee" label="Nhân viên nhận">
            <Select
              showSearch
              allowClear
              placeholder="Chọn nhân viên (nếu có)"
              filterOption={(input, option) =>
                option.label.toLowerCase().includes(input.toLowerCase())
              }
              options={employees.map((e) => ({
                value: e.id,
                label: `${e.employee_code} - ${e.full_name}`,
              }))}
            />
          </Form.Item>
          <Form.Item name="department" label="Bộ phận nhận">
            <Select
              showSearch
              allowClear
              placeholder="Chọn bộ phận (nếu có)"
              filterOption={(input, option) =>
                option.label.toLowerCase().includes(input.toLowerCase())
              }
              options={departments.map((d) => ({ value: d.id, label: d.name }))}
            />
          </Form.Item>
          <Form.Item
            name="export_date"
            label="Ngày cấp"
            rules={[{ required: true, message: "Chọn ngày!" }]}
            initialValue={dayjs()}
          >
            <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="note" label="Ghi chú">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal lịch sử VPP */}
      <Modal
        title={`📊 Lịch sử — ${selectedItem?.code} ${selectedItem?.name}`}
        open={historyModal}
        onCancel={() => setHistoryModal(false)}
        footer={null}
        width={800}
      >
        {selectedItem && (
          <div>
            {/* Tồn kho hiện tại */}
            <div
              style={{
                background: "#f0f5ff",
                borderRadius: 8,
                padding: "12px 16px",
                marginBottom: 16,
                display: "flex",
                gap: 32,
              }}
            >
              <div>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                  Tồn kho hiện tại
                </div>
                <div
                  style={{ fontWeight: 700, fontSize: 20, color: "#1677ff" }}
                >
                  {selectedItem.stock_quantity ?? 0} {selectedItem.unit_display}
                </div>
              </div>
              <div>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                  Tổng đã nhập
                </div>
                <div
                  style={{ fontWeight: 700, fontSize: 20, color: "#52c41a" }}
                >
                  {itemImports.reduce((s, i) => s + i.quantity, 0)}{" "}
                  {selectedItem.unit_display}
                </div>
              </div>
              <div>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                  Tổng đã cấp
                </div>
                <div
                  style={{ fontWeight: 700, fontSize: 20, color: "#fa8c16" }}
                >
                  {itemExports.reduce((s, e) => s + e.quantity, 0)}{" "}
                  {selectedItem.unit_display}
                </div>
              </div>
            </div>

            <Tabs
              items={[
                {
                  key: "imports",
                  label: `📥 Nhập kho (${itemImports.length})`,
                  children: (
                    <Table
                      columns={historyImportColumns}
                      dataSource={itemImports}
                      rowKey="id"
                      size="small"
                      pagination={false}
                    />
                  ),
                },
                {
                  key: "exports",
                  label: `📤 Cấp phát (${itemExports.length})`,
                  children: (
                    <Table
                      columns={historyExportColumns}
                      dataSource={itemExports}
                      rowKey="id"
                      size="small"
                      pagination={false}
                    />
                  ),
                },
              ]}
            />
          </div>
        )}
      </Modal>
    </div>
  );
}
