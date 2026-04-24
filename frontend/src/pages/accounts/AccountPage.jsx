import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Tag,
  Space,
  Modal,
  Form,
  Input,
  Select,
  Popconfirm,
  message,
  Card,
  Row,
  Col,
} from "antd";
import {
  PlusOutlined,
  KeyOutlined,
  StopOutlined,
  CheckOutlined,
} from "@ant-design/icons";
import api from "../../api/axiosConfig";

export default function AccountPage() {
  const [users, setUsers] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [form] = Form.useForm();
  const [resetForm] = Form.useForm();

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/accounts/users/");
      setUsers(data);
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async () => {
    const { data } = await api.get("/employees/");
    // Chỉ lấy nhân viên chưa có tài khoản
    setEmployees(data.filter((e) => e.status === "active"));
  };

  useEffect(() => {
    fetchUsers();
    fetchEmployees();
  }, []);

  const handleOpenModal = () => {
    form.resetFields();
    setModalOpen(true);
  };

  const handleCreateUser = async (values) => {
    try {
      await api.post("/accounts/users/", values);
      message.success("Tạo tài khoản thành công!");
      setModalOpen(false);
      fetchUsers();
    } catch (err) {
      const errors = err.response?.data;
      if (errors?.username) {
        message.error("Tên đăng nhập đã tồn tại!");
      } else {
        message.error("Có lỗi xảy ra!");
      }
    }
  };

  const handleResetPassword = async (values) => {
    try {
      await api.post(`/accounts/users/${selectedUser.id}/reset_password/`, {
        new_password: values.new_password,
      });
      message.success("Đổi mật khẩu thành công!");
      setResetModalOpen(false);
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleToggleActive = async (user) => {
    try {
      await api.post(`/accounts/users/${user.id}/toggle_active/`);
      message.success(
        user.is_active ? "Đã khóa tài khoản!" : "Đã kích hoạt tài khoản!",
      );
      fetchUsers();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  // Tự động tạo username và password khi chọn nhân viên
  const handleEmployeeChange = (employeeId) => {
    const employee = employees.find((e) => e.id === employeeId);
    if (employee) {
      form.setFieldValue("username", employee.employee_code.toLowerCase());
      form.setFieldValue("password", "abcd1234");
      form.setFieldValue("email", employee.email || "");
    }
  };

  const statCards = [
    { label: "Tổng tài khoản", value: users.length, color: "#1677ff" },
    {
      label: "Đang hoạt động",
      value: users.filter((u) => u.is_active).length,
      color: "#52c41a",
    },
    {
      label: "Đã khóa",
      value: users.filter((u) => !u.is_active).length,
      color: "#ff4d4f",
    },
  ];

  const columns = [
    {
      title: "Tên đăng nhập",
      dataIndex: "username",
      render: (n) => <strong>{n}</strong>,
    },
    {
      title: "Mã NV",
      dataIndex: "employee_code",
      render: (code) => (code ? <Tag color="blue">{code}</Tag> : "---"),
    },
    { title: "Họ tên", dataIndex: "employee_name", render: (n) => n || "---" },
    {
      title: "Vai trò",
      dataIndex: "role",
      render: (role, record) => {
        const colors = { admin: "red", hr: "blue", employee: "default" };
        return <Tag color={colors[role]}>{record.role_display}</Tag>;
      },
    },
    {
      title: "Trạng thái",
      dataIndex: "is_active",
      render: (active) =>
        active ? (
          <Tag color="green">Hoạt động</Tag>
        ) : (
          <Tag color="red">Đã khóa</Tag>
        ),
    },
    {
      title: "Đăng nhập lần cuối",
      dataIndex: "last_login",
      render: (d) =>
        d ? new Date(d).toLocaleString("vi-VN") : "Chưa đăng nhập",
    },
    {
      title: "Hành động",
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<KeyOutlined />}
            onClick={() => {
              setSelectedUser(record);
              resetForm.resetFields();
              setResetModalOpen(true);
            }}
          >
            Đổi MK
          </Button>
          <Popconfirm
            title={
              record.is_active
                ? "Xác nhận khóa tài khoản?"
                : "Xác nhận kích hoạt?"
            }
            onConfirm={() => handleToggleActive(record)}
          >
            <Button
              size="small"
              danger={record.is_active}
              icon={record.is_active ? <StopOutlined /> : <CheckOutlined />}
            >
              {record.is_active ? "Khóa" : "Kích hoạt"}
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      {/* Stat Cards */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        {statCards.map((card, i) => (
          <Col span={8} key={i}>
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

      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <h2>Quản lý Tài khoản</h2>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleOpenModal}
        >
          Tạo tài khoản
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={users}
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />

      {/* Modal tạo tài khoản */}
      <Modal
        title="Tạo tài khoản mới"
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        okText="Tạo tài khoản"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleCreateUser}>
          <Form.Item name="employee" label="Nhân viên">
            <Select
              showSearch
              placeholder="Chọn nhân viên (không bắt buộc)"
              allowClear
              filterOption={(input, option) =>
                option.label.toLowerCase().includes(input.toLowerCase())
              }
              options={employees.map((e) => ({
                value: e.id,
                label: `${e.employee_code} - ${e.full_name}`,
              }))}
              onChange={handleEmployeeChange}
            />
          </Form.Item>
          <Form.Item
            name="username"
            label="Tên đăng nhập"
            rules={[{ required: true, message: "Nhập tên đăng nhập!" }]}
          >
            <Input placeholder="VD: ct2026001" />
          </Form.Item>
          <Form.Item
            name="password"
            label="Mật khẩu mặc định"
            rules={[{ required: true, message: "Nhập mật khẩu!" }]}
          >
            <Input.Password placeholder="Mặc định: abcd1234" />
          </Form.Item>
          <Form.Item name="email" label="Email">
            <Input placeholder="Email" />
          </Form.Item>
          <Form.Item
            name="role"
            label="Vai trò"
            rules={[{ required: true, message: "Chọn vai trò!" }]}
            initialValue="employee"
          >
            <Select
              options={[
                { value: "admin", label: "Admin" },
                { value: "hr", label: "Nhân sự" },
                { value: "employee", label: "Nhân viên" },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal đổi mật khẩu */}
      <Modal
        title={`Đổi mật khẩu — ${selectedUser?.username}`}
        open={resetModalOpen}
        onCancel={() => setResetModalOpen(false)}
        onOk={() => resetForm.submit()}
        okText="Xác nhận"
        cancelText="Hủy"
      >
        <Form form={resetForm} layout="vertical" onFinish={handleResetPassword}>
          <Form.Item
            name="new_password"
            label="Mật khẩu mới"
            rules={[
              { required: true, message: "Nhập mật khẩu mới!" },
              { min: 6, message: "Mật khẩu ít nhất 6 ký tự!" },
            ]}
          >
            <Input.Password placeholder="Nhập mật khẩu mới" />
          </Form.Item>
          <Form.Item
            name="confirm_password"
            label="Xác nhận mật khẩu"
            dependencies={["new_password"]}
            rules={[
              { required: true, message: "Xác nhận mật khẩu!" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  if (!value || getFieldValue("new_password") === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error("Mật khẩu không khớp!"));
                },
              }),
            ]}
          >
            <Input.Password placeholder="Xác nhận mật khẩu" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
