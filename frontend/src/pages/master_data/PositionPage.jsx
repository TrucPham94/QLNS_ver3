import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Space,
  Popconfirm,
  message,
  Tag,
} from "antd";
import { PlusOutlined } from "@ant-design/icons";
import api from "../../api/axiosConfig";

export default function PositionPage() {
  const [positions, setPositions] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingPosition, setEditingPosition] = useState(null);
  const [form] = Form.useForm();

  const fetchPositions = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/master/positions/");
      setPositions(data);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    const { data } = await api.get("/master/departments/");
    setDepartments(data);
  };

  useEffect(() => {
    fetchPositions();
    fetchDepartments();
  }, []);

  const handleOpenModal = (position = null) => {
    setEditingPosition(position);
    form.setFieldsValue(
      position || { name: "", department: null, role: "employee" },
    );
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    try {
      if (editingPosition) {
        await api.put(`/master/positions/${editingPosition.id}/`, values);
        message.success("Cập nhật vị trí thành công!");
      } else {
        await api.post("/master/positions/", values);
        message.success("Thêm vị trí thành công!");
      }
      setModalOpen(false);
      fetchPositions();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/master/positions/${id}/`);
      message.success("Đã xóa vị trí!");
      fetchPositions();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const columns = [
    { title: "Tên vị trí", dataIndex: "name" },
    { title: "Phòng ban", dataIndex: "department_name" },
    { title: "Chi nhánh", dataIndex: "branch_name" },
    {
      title: "Loại vị trí",
      dataIndex: "role",
      render: (role) => (
        <Tag color={role === "manager" ? "gold" : "blue"}>
          {role === "manager" ? "Quản lý" : "Nhân viên"}
        </Tag>
      ),
    },
    {
      title: "Hành động",
      render: (_, record) => (
        <Space>
          <Button size="small" onClick={() => handleOpenModal(record)}>
            Sửa
          </Button>
          <Popconfirm
            title="Xác nhận xóa?"
            onConfirm={() => handleDelete(record.id)}
          >
            <Button size="small" danger>
              Xóa
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <h2>Quản lý Vị trí</h2>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => handleOpenModal()}
        >
          Thêm vị trí
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={positions}
        loading={loading}
        rowKey="id"
      />

      <Modal
        title={editingPosition ? "Sửa vị trí" : "Thêm vị trí"}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="department"
            label="Phòng ban"
            rules={[{ required: true, message: "Chọn phòng ban!" }]}
          >
            <Select placeholder="Chọn phòng ban">
              {departments.map((d) => (
                <Select.Option key={d.id} value={d.id}>
                  {d.name} - {d.branch_name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="name"
            label="Tên vị trí"
            rules={[{ required: true, message: "Nhập tên vị trí!" }]}
          >
            <Input placeholder="VD: Nhân viên kinh doanh" />
          </Form.Item>
          <Form.Item
            name="role"
            label="Loại vị trí"
            rules={[{ required: true, message: "Chọn loại vị trí!" }]}
          >
            <Select
              options={[
                { value: "manager", label: "Quản lý" },
                { value: "employee", label: "Nhân viên" },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
