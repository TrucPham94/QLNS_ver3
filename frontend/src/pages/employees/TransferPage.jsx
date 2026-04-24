import { useEffect, useState, useMemo } from "react";
import {
  Table,
  Tag,
  Card,
  Row,
  Col,
  Button,
  Modal,
  Form,
  Select,
  DatePicker,
  Input,
  message,
  Space,
} from "antd";
import { PlusOutlined, SwapOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import api from "../../api/axiosConfig";
import dayjs from "dayjs";

export default function TransferPage() {
  const [transfers, setTransfers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [branches, setBranches] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [newBranch, setNewBranch] = useState(null);
  const [newDepartment, setNewDepartment] = useState(null);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const fetchTransfers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/transfer-histories/");
      setTransfers(data);
    } finally {
      setLoading(false);
    }
  };

  const fetchMasterData = async () => {
    const [empRes, branchRes, deptRes, posRes] = await Promise.all([
      api.get("/employees/"),
      api.get("/master/branches/"),
      api.get("/master/departments/"),
      api.get("/master/positions/"),
    ]);
    setEmployees(empRes.data.filter((e) => e.status === "active"));
    setBranches(branchRes.data);
    setDepartments(deptRes.data);
    setPositions(posRes.data);
  };

  useEffect(() => {
    fetchTransfers();
    fetchMasterData();
  }, []);

  // Departments lọc theo branch mới chọn
  const filteredDepartments = useMemo(() => {
    if (!newBranch) return [];
    return departments.filter((d) => d.branch === newBranch);
  }, [departments, newBranch]);

  // Positions lọc theo department mới chọn
  const filteredPositions = useMemo(() => {
    if (!newDepartment) return [];
    return positions.filter((p) => p.department === newDepartment);
  }, [positions, newDepartment]);

  const handleOpenModal = () => {
    setSelectedEmployee(null);
    setNewBranch(null);
    setNewDepartment(null);
    form.resetFields();
    setModalOpen(true);
  };

  const handleEmployeeChange = (empId) => {
    const emp = employees.find((e) => e.id === empId);
    setSelectedEmployee(emp || null);
    // Reset các trường vị trí mới
    form.setFieldsValue({
      new_branch_id: undefined,
      new_department_id: undefined,
      new_position_id: undefined,
    });
    setNewBranch(null);
    setNewDepartment(null);
  };

  const handleSubmit = async (values) => {
    try {
      await api.post("/transfer-histories/transfer/", {
        employee_id: values.employee_id,
        new_position_id: values.new_position_id,
        new_department_id: values.new_department_id,
        new_branch_id: values.new_branch_id,
        effective_date: values.effective_date?.format("YYYY-MM-DD"),
        decision_number: values.decision_number || "",
        reason: values.reason || "",
        note: values.note || "",
      });
      message.success("Điều chuyển thành công!");
      setModalOpen(false);
      await fetchTransfers();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const columns = [
    {
      title: "Nhân viên",
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 600 }}>{r.employee_name}</div>
          <Tag color="blue" style={{ marginTop: 2 }}>
            {r.employee_code}
          </Tag>
        </div>
      ),
    },
    {
      title: "Từ vị trí",
      render: (_, r) => (
        <div style={{ fontSize: 13 }}>
          <div>{r.old_position_name || "---"}</div>
          <div style={{ color: "#8c8c8c" }}>
            {r.old_department_name} · {r.old_branch_name}
          </div>
        </div>
      ),
    },
    {
      title: "",
      width: 32,
      render: () => <SwapOutlined style={{ color: "#1677ff" }} />,
    },
    {
      title: "Sang vị trí",
      render: (_, r) => (
        <div style={{ fontSize: 13 }}>
          <div style={{ fontWeight: 600, color: "#389e0d" }}>
            {r.new_position_name || "---"}
          </div>
          <div style={{ color: "#8c8c8c" }}>
            {r.new_department_name} · {r.new_branch_name}
          </div>
        </div>
      ),
    },
    {
      title: "Ngày hiệu lực",
      dataIndex: "effective_date",
      render: (d) => dayjs(d).format("DD/MM/YYYY"),
    },
    {
      title: "Số quyết định",
      dataIndex: "decision_number",
      render: (v) => v || "---",
    },
    {
      title: "Lý do",
      dataIndex: "reason",
      render: (v) =>
        v ? (
          <span style={{ fontSize: 13 }}>{v}</span>
        ) : (
          <span style={{ color: "#ccc" }}>---</span>
        ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "created_at",
      render: (d) => dayjs(d).format("DD/MM/YYYY HH:mm"),
    },
    {
      title: "",
      render: (_, r) => (
        <Button size="small" onClick={() => navigate(`/employees/${r.employee}`)}>
          Hồ sơ
        </Button>
      ),
    },
  ];

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <h2 style={{ margin: 0 }}>🔄 Điều chuyển vị trí</h2>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleOpenModal}
        >
          Tạo điều chuyển
        </Button>
      </div>

      {/* Stat cards */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        {[
          {
            label: "Tổng điều chuyển",
            value: transfers.length,
            color: "#1677ff",
          },
          {
            label: "Tháng này",
            value: transfers.filter(
              (t) =>
                dayjs(t.effective_date).month() === dayjs().month() &&
                dayjs(t.effective_date).year() === dayjs().year()
            ).length,
            color: "#52c41a",
          },
          {
            label: "Năm nay",
            value: transfers.filter(
              (t) => dayjs(t.effective_date).year() === dayjs().year()
            ).length,
            color: "#722ed1",
          },
        ].map((c, i) => (
          <Col span={8} key={i}>
            <Card size="small" style={{ borderTop: `3px solid ${c.color}` }}>
              <div style={{ fontSize: 24, fontWeight: "bold", color: c.color }}>
                {c.value}
              </div>
              <div style={{ color: "#8c8c8c", fontSize: 13 }}>{c.label}</div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={transfers}
          rowKey="id"
          loading={loading}
          size="small"
          pagination={{ pageSize: 15 }}
        />
      </Card>

      {/* Modal tạo điều chuyển */}
      <Modal
        title="Tạo quyết định điều chuyển"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        okText="Xác nhận điều chuyển"
        cancelText="Hủy"
        width={600}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="employee_id"
            label="Nhân viên"
            rules={[{ required: true, message: "Chọn nhân viên!" }]}
          >
            <Select
              showSearch
              placeholder="Tìm nhân viên..."
              filterOption={(input, option) =>
                option.label.toLowerCase().includes(input.toLowerCase())
              }
              onChange={handleEmployeeChange}
              options={employees.map((e) => ({
                value: e.id,
                label: `${e.full_name} (${e.employee_code})`,
              }))}
            />
          </Form.Item>

          {/* Vị trí hiện tại */}
          {selectedEmployee && (
            <div
              style={{
                background: "#f5f5f5",
                padding: 12,
                borderRadius: 8,
                marginBottom: 16,
                fontSize: 13,
              }}
            >
              <div style={{ color: "#8c8c8c", marginBottom: 4 }}>
                Vị trí hiện tại
              </div>
              <Space wrap>
                <Tag color="orange">{selectedEmployee.position_name || "---"}</Tag>
                <Tag color="blue">{selectedEmployee.department_name || "---"}</Tag>
                <Tag color="purple">{selectedEmployee.branch_name || "---"}</Tag>
              </Space>
            </div>
          )}

          <div
            style={{
              fontWeight: 600,
              color: "#1677ff",
              marginBottom: 12,
              borderBottom: "1px solid #f0f0f0",
              paddingBottom: 6,
            }}
          >
            Vị trí mới
          </div>

          <Form.Item
            name="new_branch_id"
            label="Chi nhánh mới"
            rules={[{ required: true, message: "Chọn chi nhánh!" }]}
          >
            <Select
              placeholder="Chọn chi nhánh"
              onChange={(v) => {
                setNewBranch(v);
                setNewDepartment(null);
                form.setFieldsValue({
                  new_department_id: undefined,
                  new_position_id: undefined,
                });
              }}
              options={branches.map((b) => ({ value: b.id, label: b.name }))}
            />
          </Form.Item>

          <Form.Item
            name="new_department_id"
            label="Bộ phận mới"
            rules={[{ required: true, message: "Chọn bộ phận!" }]}
          >
            <Select
              placeholder={newBranch ? "Chọn bộ phận" : "Chọn chi nhánh trước"}
              disabled={!newBranch}
              onChange={(v) => {
                setNewDepartment(v);
                form.setFieldsValue({ new_position_id: undefined });
              }}
              options={filteredDepartments.map((d) => ({
                value: d.id,
                label: d.name,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="new_position_id"
            label="Chức vụ mới"
            rules={[{ required: true, message: "Chọn chức vụ!" }]}
          >
            <Select
              placeholder={
                newDepartment ? "Chọn chức vụ" : "Chọn bộ phận trước"
              }
              disabled={!newDepartment}
              options={filteredPositions.map((p) => ({
                value: p.id,
                label: p.name,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="effective_date"
            label="Ngày hiệu lực"
            rules={[{ required: true, message: "Chọn ngày hiệu lực!" }]}
          >
            <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
          </Form.Item>

          <Form.Item name="decision_number" label="Số quyết định">
            <Input placeholder="VD: QĐ-2024-001" />
          </Form.Item>

          <Form.Item name="reason" label="Lý do điều chuyển">
            <Input.TextArea rows={2} placeholder="Lý do điều chuyển..." />
          </Form.Item>

          <Form.Item name="note" label="Ghi chú">
            <Input.TextArea rows={2} placeholder="Ghi chú thêm..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
