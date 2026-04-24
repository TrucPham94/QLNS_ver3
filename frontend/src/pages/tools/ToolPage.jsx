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
  Timeline,
} from "antd";
import {
  PlusOutlined,
  ToolOutlined,
  RollbackOutlined,
  DeleteOutlined,
  SearchOutlined,
  ClearOutlined,
  HistoryOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import api from "../../api/axiosConfig";
import dayjs from "dayjs";
import * as XLSX from "xlsx";

const STATUS_COLORS = {
  in_stock: "green",
  in_use: "blue",
  returned: "orange",
  disposed: "red",
};

const CONDITION_COLORS = {
  good: "green",
  fair: "blue",
  poor: "orange",
  broken: "red",
};

export default function ToolPage() {
  const [categories, setCategories] = useState([]);
  const [tools, setTools] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);

  const [categoryModal, setCategoryModal] = useState(false);
  const [toolModal, setToolModal] = useState(false);
  const [exportModal, setExportModal] = useState(false);
  const [returnModal, setReturnModal] = useState(false);
  const [disposeModal, setDisposeModal] = useState(false);
  const [historyModal, setHistoryModal] = useState(false);

  const [editingCategory, setEditingCategory] = useState(null);
  const [editingTool, setEditingTool] = useState(null);
  const [selectedTool, setSelectedTool] = useState(null);

  const [toolFilters, setToolFilters] = useState({
    search: "",
    status: null,
    category: null,
  });

  const [categoryForm] = Form.useForm();
  const [toolForm] = Form.useForm();
  const [exportForm] = Form.useForm();
  const [returnForm] = Form.useForm();
  const [disposeForm] = Form.useForm();

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [catRes, toolRes, transRes, statsRes, empRes, deptRes] =
        await Promise.all([
          api.get("/tools/categories/"),
          api.get("/tools/tools/"),
          api.get("/tools/transactions/"),
          api.get("/tools/tools/statistics/"),
          api.get("/employees/?status=active"),
          api.get("/master/departments/"),
        ]);
      setCategories(catRes.data);
      setTools(toolRes.data);
      setTransactions(transRes.data);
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

  // Filter tools
  const filteredTools = tools.filter((t) => {
    if (
      toolFilters.search &&
      !t.name?.toLowerCase().includes(toolFilters.search.toLowerCase()) &&
      !t.code?.toLowerCase().includes(toolFilters.search.toLowerCase()) &&
      !t.serial_number?.toLowerCase().includes(toolFilters.search.toLowerCase())
    )
      return false;
    if (toolFilters.status && t.status !== toolFilters.status) return false;
    if (toolFilters.category && t.category !== toolFilters.category)
      return false;
    return true;
  });

  // Category CRUD
  const handleOpenCategory = (record = null) => {
    setEditingCategory(record);
    categoryForm.setFieldsValue(record || { unit: "cai", is_active: true });
    setCategoryModal(true);
  };

  const handleSaveCategory = async (values) => {
    try {
      if (editingCategory) {
        await api.put(`/tools/categories/${editingCategory.id}/`, values);
        message.success("Cập nhật thành công!");
      } else {
        await api.post("/tools/categories/", values);
        message.success("Thêm thành công!");
      }
      setCategoryModal(false);
      fetchAll();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  // Tool CRUD
  const handleOpenTool = (record = null) => {
    setEditingTool(record);
    toolForm.setFieldsValue(
      record
        ? {
            ...record,
            purchase_date: record.purchase_date
              ? dayjs(record.purchase_date)
              : null,
          }
        : { unit: "cai", condition: "good", status: "in_stock" },
    );
    setToolModal(true);
  };

  const handleSaveTool = async (values) => {
    try {
      const payload = {
        ...values,
        purchase_date: values.purchase_date?.format("YYYY-MM-DD") || null,
      };
      if (editingTool) {
        await api.put(`/tools/tools/${editingTool.id}/`, payload);
        message.success("Cập nhật thành công!");
      } else {
        await api.post("/tools/tools/", payload);
        message.success("Thêm thành công!");
      }
      setToolModal(false);
      fetchAll();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleDeleteTool = async (id) => {
    try {
      await api.delete(`/tools/tools/${id}/`);
      message.success("Đã xóa!");
      fetchAll();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  // Export tool
  const handleExportTool = async (values) => {
    try {
      await api.post(`/tools/tools/${selectedTool.id}/export_tool/`, {
        ...values,
        date: values.date?.format("YYYY-MM-DD"),
      });
      message.success("Cấp phát thành công!");
      setExportModal(false);
      fetchAll();
    } catch (err) {
      message.error(err.response?.data?.error || "Có lỗi xảy ra!");
    }
  };

  // Return tool
  const handleReturnTool = async (values) => {
    try {
      await api.post(`/tools/tools/${selectedTool.id}/return_tool/`, {
        ...values,
        date: values.date?.format("YYYY-MM-DD"),
      });
      message.success("Thu hồi thành công!");
      setReturnModal(false);
      fetchAll();
    } catch (err) {
      message.error(err.response?.data?.error || "Có lỗi xảy ra!");
    }
  };

  // Dispose tool
  const handleDisposeTool = async (values) => {
    try {
      await api.post(`/tools/tools/${selectedTool.id}/dispose_tool/`, {
        ...values,
        date: values.date?.format("YYYY-MM-DD"),
      });
      message.success("Thanh lý thành công!");
      setDisposeModal(false);
      fetchAll();
    } catch (err) {
      message.error(err.response?.data?.error || "Có lỗi xảy ra!");
    }
  };

  // Lịch sử
  const handleViewHistory = (tool) => {
    setSelectedTool(tool);
    setHistoryModal(true);
  };

  const toolTransactions = selectedTool
    ? transactions.filter((t) => t.tool === selectedTool.id)
    : [];

  // Xuất Excel
  const handleExportExcel = () => {
    const data = filteredTools.map((t) => ({
      "Mã CCDC": t.code,
      "Tên CCDC": t.name,
      "Danh mục": t.category_name || "---",
      Serial: t.serial_number || "---",
      "Đơn vị": t.unit_display,
      "Trạng thái": t.status_display,
      "Tình trạng": t.condition_display,
      "Đang dùng bởi":
        t.current_employee_name || t.current_department_name || "---",
      "Ngày mua": t.purchase_date
        ? dayjs(t.purchase_date).format("DD/MM/YYYY")
        : "---",
      "Giá mua": t.purchase_price
        ? Number(t.purchase_price).toLocaleString("vi-VN")
        : "---",
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    ws["!cols"] = Object.keys(data[0] || {}).map(() => ({ wch: 20 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "CCDC");
    XLSX.writeFile(wb, `ccdc_${dayjs().format("DDMMYYYY")}.xlsx`);
  };

  const statCards = [
    { label: "Tổng CCDC", value: stats.total || 0, color: "#1677ff" },
    { label: "Trong kho", value: stats.in_stock || 0, color: "#52c41a" },
    { label: "Đang sử dụng", value: stats.in_use || 0, color: "#1677ff" },
    { label: "Đã thanh lý", value: stats.disposed || 0, color: "#ff4d4f" },
  ];

  const toolColumns = [
    {
      title: "Mã CCDC",
      dataIndex: "code",
      render: (code) => <Tag color="blue">{code}</Tag>,
    },
    {
      title: "Tên CCDC",
      dataIndex: "name",
      render: (n) => <strong>{n}</strong>,
    },
    {
      title: "Danh mục",
      dataIndex: "category_name",
      render: (n) => n || "---",
    },
    { title: "Serial", dataIndex: "serial_number", render: (s) => s || "---" },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (status, record) => (
        <Tag color={STATUS_COLORS[status]}>{record.status_display}</Tag>
      ),
    },
    {
      title: "Tình trạng",
      dataIndex: "condition",
      render: (condition, record) => (
        <Tag color={CONDITION_COLORS[condition]}>
          {record.condition_display}
        </Tag>
      ),
    },
    {
      title: "Đang dùng bởi",
      render: (_, record) =>
        record.current_employee_name
          ? `${record.current_employee_name} (${record.current_employee_code})`
          : record.current_department_name || "---",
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
          {record.status === "in_stock" && (
            <Button
              size="small"
              type="primary"
              icon={<ToolOutlined />}
              onClick={() => {
                setSelectedTool(record);
                exportForm.resetFields();
                setExportModal(true);
              }}
            >
              Cấp phát
            </Button>
          )}
          {record.status === "in_use" && (
            <Button
              size="small"
              icon={<RollbackOutlined />}
              onClick={() => {
                setSelectedTool(record);
                returnForm.resetFields();
                setReturnModal(true);
              }}
            >
              Thu hồi
            </Button>
          )}
          {record.status !== "disposed" && (
            <Button
              size="small"
              danger
              icon={<DeleteOutlined />}
              onClick={() => {
                setSelectedTool(record);
                disposeForm.resetFields();
                setDisposeModal(true);
              }}
            >
              Thanh lý
            </Button>
          )}
          <Button size="small" onClick={() => handleOpenTool(record)}>
            Sửa
          </Button>
          <Popconfirm
            title="Xác nhận xóa?"
            onConfirm={() => handleDeleteTool(record.id)}
          >
            <Button size="small" danger>
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const transactionTypeColors = {
    import: "green",
    export: "blue",
    return: "orange",
    dispose: "red",
  };

  return (
    <div>
      <h2 style={{ marginBottom: 24 }}>🔧 Quản lý Công cụ dụng cụ</h2>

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

      {/* Tabs */}
      <Card>
        <Tabs
          defaultActiveKey="tools"
          items={[
            {
              key: "tools",
              label: "🔧 Danh sách CCDC",
              children: (
                <div>
                  {/* Filter */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 16,
                    }}
                  >
                    <Space wrap>
                      <Input
                        placeholder="Tìm mã, tên, serial..."
                        prefix={<SearchOutlined />}
                        style={{ width: 200 }}
                        value={toolFilters.search}
                        onChange={(e) =>
                          setToolFilters((prev) => ({
                            ...prev,
                            search: e.target.value,
                          }))
                        }
                      />
                      <Select
                        placeholder="Trạng thái"
                        allowClear
                        style={{ width: 160 }}
                        value={toolFilters.status}
                        onChange={(v) =>
                          setToolFilters((prev) => ({ ...prev, status: v }))
                        }
                        options={[
                          { value: "in_stock", label: "Trong kho" },
                          { value: "in_use", label: "Đang sử dụng" },
                          { value: "returned", label: "Đã thu hồi" },
                          { value: "disposed", label: "Đã thanh lý" },
                        ]}
                      />
                      <Select
                        placeholder="Danh mục"
                        allowClear
                        style={{ width: 160 }}
                        value={toolFilters.category}
                        onChange={(v) =>
                          setToolFilters((prev) => ({ ...prev, category: v }))
                        }
                        options={categories.map((c) => ({
                          value: c.id,
                          label: c.name,
                        }))}
                      />
                      <Button
                        icon={<ClearOutlined />}
                        onClick={() =>
                          setToolFilters({
                            search: "",
                            status: null,
                            category: null,
                          })
                        }
                      >
                        Xóa filter
                      </Button>
                      <Button
                        icon={<DownloadOutlined />}
                        onClick={handleExportExcel}
                      >
                        Xuất Excel
                      </Button>
                    </Space>
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={() => handleOpenTool()}
                    >
                      Thêm CCDC
                    </Button>
                  </div>
                  <Table
                    columns={toolColumns}
                    dataSource={filteredTools}
                    rowKey="id"
                    loading={loading}
                    pagination={{ pageSize: 10 }}
                  />
                </div>
              ),
            },
            {
              key: "categories",
              label: "📋 Danh mục",
              children: (
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "flex-end",
                      marginBottom: 16,
                    }}
                  >
                    <Button
                      type="primary"
                      icon={<PlusOutlined />}
                      onClick={() => handleOpenCategory()}
                    >
                      Thêm danh mục
                    </Button>
                  </div>
                  <Table
                    columns={[
                      {
                        title: "Mã",
                        dataIndex: "code",
                        render: (code) => <Tag color="blue">{code}</Tag>,
                      },
                      {
                        title: "Tên danh mục",
                        dataIndex: "name",
                        render: (n) => <strong>{n}</strong>,
                      },
                      { title: "Đơn vị", dataIndex: "unit_display" },
                      { title: "Số lượng CCDC", dataIndex: "total_tools" },
                      {
                        title: "Trạng thái",
                        dataIndex: "is_active",
                        render: (v) =>
                          v ? (
                            <Tag color="green">Đang dùng</Tag>
                          ) : (
                            <Tag>Ngừng dùng</Tag>
                          ),
                      },
                      {
                        title: "Hành động",
                        render: (_, record) => (
                          <Space>
                            <Button
                              size="small"
                              onClick={() => handleOpenCategory(record)}
                            >
                              Sửa
                            </Button>
                            <Popconfirm
                              title="Xác nhận xóa?"
                              onConfirm={async () => {
                                await api.delete(
                                  `/tools/categories/${record.id}/`,
                                );
                                fetchAll();
                              }}
                            >
                              <Button size="small" danger>
                                Xóa
                              </Button>
                            </Popconfirm>
                          </Space>
                        ),
                      },
                    ]}
                    dataSource={categories}
                    rowKey="id"
                    size="small"
                    pagination={false}
                  />
                </div>
              ),
            },
          ]}
        />
      </Card>

      {/* Modal danh mục */}
      <Modal
        title={editingCategory ? "Sửa danh mục" : "Thêm danh mục"}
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
            label="Tên danh mục"
            rules={[{ required: true, message: "Nhập tên!" }]}
          >
            <Input placeholder="VD: Máy tính, Điện thoại..." />
          </Form.Item>
          <Form.Item name="unit" label="Đơn vị tính">
            <Select
              options={[
                { value: "cai", label: "Cái" },
                { value: "bo", label: "Bộ" },
                { value: "chiec", label: "Chiếc" },
                { value: "hop", label: "Hộp" },
                { value: "khac", label: "Khác" },
              ]}
            />
          </Form.Item>
          <Form.Item name="description" label="Mô tả">
            <Input.TextArea rows={2} />
          </Form.Item>
          <Form.Item name="is_active" label="Trạng thái" initialValue={true}>
            <Select
              options={[
                { value: true, label: "Đang dùng" },
                { value: false, label: "Ngừng dùng" },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal thêm/sửa CCDC */}
      <Modal
        title={editingTool ? "Sửa CCDC" : "Thêm CCDC mới"}
        open={toolModal}
        onCancel={() => setToolModal(false)}
        onOk={() => toolForm.submit()}
        okText="Lưu"
        cancelText="Hủy"
        width={600}
      >
        <Form form={toolForm} layout="vertical" onFinish={handleSaveTool}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item
                name="name"
                label="Tên CCDC"
                rules={[{ required: true, message: "Nhập tên!" }]}
              >
                <Input placeholder="VD: Laptop Dell, Máy in HP..." />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="category" label="Danh mục">
                <Select
                  allowClear
                  placeholder="Chọn danh mục"
                  options={categories.map((c) => ({
                    value: c.id,
                    label: c.name,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="serial_number" label="Số serial">
                <Input placeholder="Serial number..." />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="unit" label="Đơn vị">
                <Select
                  options={[
                    { value: "cai", label: "Cái" },
                    { value: "bo", label: "Bộ" },
                    { value: "chiec", label: "Chiếc" },
                    { value: "hop", label: "Hộp" },
                    { value: "khac", label: "Khác" },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="condition" label="Tình trạng">
                <Select
                  options={[
                    { value: "good", label: "Tốt" },
                    { value: "fair", label: "Bình thường" },
                    { value: "poor", label: "Cần sửa chữa" },
                    { value: "broken", label: "Hỏng" },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="purchase_date" label="Ngày mua">
                <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="purchase_price" label="Giá mua (VNĐ)">
                <InputNumber
                  min={0}
                  style={{ width: "100%" }}
                  formatter={(v) =>
                    `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                  }
                  parser={(v) => v.replace(/,/g, "")}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="note" label="Ghi chú">
                <Input.TextArea rows={2} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Modal cấp phát */}
      <Modal
        title={`Cấp phát — ${selectedTool?.code} ${selectedTool?.name}`}
        open={exportModal}
        onCancel={() => setExportModal(false)}
        onOk={() => exportForm.submit()}
        okText="Xác nhận"
        cancelText="Hủy"
      >
        <Form form={exportForm} layout="vertical" onFinish={handleExportTool}>
          <Form.Item name="employee" label="Nhân viên nhận">
            <Select
              showSearch
              allowClear
              placeholder="Chọn nhân viên"
              filterOption={(input, option) =>
                option.label.toLowerCase().includes(input.toLowerCase())
              }
              options={employees.map((e) => ({
                value: e.id,
                label: `${e.employee_code} - ${e.full_name}`,
              }))}
              onChange={(employeeId) => {
                // Tự động điền bộ phận
                const emp = employees.find((e) => e.id === employeeId);
                if (emp) {
                  exportForm.setFieldValue("department", emp.department);
                } else {
                  exportForm.setFieldValue("department", null);
                }
              }}
            />
          </Form.Item>
          <Form.Item name="department" label="Bộ phận nhận">
            <Select
              placeholder="Tự động điền khi chọn nhân viên"
              options={departments.map((d) => ({ value: d.id, label: d.name }))}
              disabled // không cho chỉnh tay
            />
          </Form.Item>
          <Form.Item
            name="condition_after"
            label="Tình trạng khi cấp"
            initialValue="good"
          >
            <Select
              options={[
                { value: "good", label: "Tốt" },
                { value: "fair", label: "Bình thường" },
                { value: "poor", label: "Cần sửa chữa" },
                { value: "broken", label: "Hỏng" },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="date"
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

      {/* Modal thu hồi */}
      <Modal
        title={`Thu hồi — ${selectedTool?.code} ${selectedTool?.name}`}
        open={returnModal}
        onCancel={() => setReturnModal(false)}
        onOk={() => returnForm.submit()}
        okText="Xác nhận"
        cancelText="Hủy"
      >
        <Form form={returnForm} layout="vertical" onFinish={handleReturnTool}>
          <Form.Item
            name="condition_after"
            label="Tình trạng sau khi thu hồi"
            rules={[{ required: true, message: "Chọn tình trạng!" }]}
          >
            <Select
              options={[
                { value: "good", label: "Tốt" },
                { value: "fair", label: "Bình thường" },
                { value: "poor", label: "Cần sửa chữa" },
                { value: "broken", label: "Hỏng" },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="date"
            label="Ngày thu hồi"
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

      {/* Modal thanh lý */}
      <Modal
        title={`Thanh lý — ${selectedTool?.code} ${selectedTool?.name}`}
        open={disposeModal}
        onCancel={() => setDisposeModal(false)}
        onOk={() => disposeForm.submit()}
        okText="Xác nhận thanh lý"
        okButtonProps={{ danger: true }}
        cancelText="Hủy"
      >
        <Alert
          message="Lưu ý: Hành động này không thể hoàn tác!"
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
        />
        <Form form={disposeForm} layout="vertical" onFinish={handleDisposeTool}>
          <Form.Item
            name="date"
            label="Ngày thanh lý"
            rules={[{ required: true, message: "Chọn ngày!" }]}
            initialValue={dayjs()}
          >
            <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="note" label="Lý do thanh lý">
            <Input.TextArea rows={2} placeholder="Lý do thanh lý..." />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal lịch sử */}
      <Modal
        title={`📊 Lịch sử — ${selectedTool?.code} ${selectedTool?.name}`}
        open={historyModal}
        onCancel={() => setHistoryModal(false)}
        footer={null}
        width={600}
      >
        {selectedTool && (
          <div>
            <div
              style={{
                background: "#f0f5ff",
                borderRadius: 8,
                padding: "12px 16px",
                marginBottom: 16,
                display: "flex",
                gap: 24,
              }}
            >
              <div>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>Trạng thái</div>
                <Tag color={STATUS_COLORS[selectedTool.status]}>
                  {selectedTool.status_display}
                </Tag>
              </div>
              <div>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>Tình trạng</div>
                <Tag color={CONDITION_COLORS[selectedTool.condition]}>
                  {selectedTool.condition_display}
                </Tag>
              </div>
              {selectedTool.current_employee_name && (
                <div>
                  <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                    Đang dùng bởi
                  </div>
                  <div style={{ fontWeight: 600 }}>
                    {selectedTool.current_employee_name}
                  </div>
                </div>
              )}
            </div>

            {toolTransactions.length > 0 ? (
              <Timeline
                items={toolTransactions.map((t) => ({
                  color: transactionTypeColors[t.transaction_type] || "blue",
                  children: (
                    <div>
                      <div style={{ fontWeight: 600 }}>
                        {t.transaction_type_display}
                        {t.employee_name &&
                          ` → ${t.employee_name} (${t.employee_code})`}
                        {t.department_name && ` → ${t.department_name}`}
                      </div>
                      <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                        {dayjs(t.date).format("DD/MM/YYYY")}
                        {t.condition_before_display &&
                          ` • ${t.condition_before_display} → ${t.condition_after_display}`}
                      </div>
                      {t.note && (
                        <div
                          style={{
                            color: "#595959",
                            fontSize: 13,
                            marginTop: 4,
                            background: "#f5f5f5",
                            padding: "4px 8px",
                            borderRadius: 4,
                          }}
                        >
                          {t.note}
                        </div>
                      )}
                    </div>
                  ),
                }))}
              />
            ) : (
              <div
                style={{ textAlign: "center", color: "#8c8c8c", padding: 24 }}
              >
                Chưa có lịch sử giao dịch
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
