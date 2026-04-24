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
} from "antd";
import { PlusOutlined } from "@ant-design/icons";
import api from "../../api/axiosConfig";

export default function DepartmentPage() {
  const [departments, setDepartments] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingDept, setEditingDept] = useState(null);
  const [form] = Form.useForm();

  const fetchDepartments = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/master/departments/");
      setDepartments(data);
    } finally {
      setLoading(false);
    }
  };

  const fetchBranches = async () => {
    const { data } = await api.get("/master/branches/");
    setBranches(data);
  };

  useEffect(() => {
    fetchDepartments();
    fetchBranches();
  }, []);

  const handleOpenModal = (dept = null) => {
    setEditingDept(dept);
    form.setFieldsValue(dept || { name: "", branch: null });
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    try {
      if (editingDept) {
        await api.put(`/master/departments/${editingDept.id}/`, values);
        message.success("Cập nhật phòng ban thành công!");
      } else {
        await api.post("/master/departments/", values);
        message.success("Thêm phòng ban thành công!");
      }
      setModalOpen(false);
      fetchDepartments();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/master/departments/${id}/`);
      message.success("Đã xóa phòng ban!");
      fetchDepartments();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const columns = [
    { title: "Tên phòng ban", dataIndex: "name" },
    { title: "Chi nhánh", dataIndex: "branch_name" },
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
        <h2>Quản lý Phòng ban</h2>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => handleOpenModal()}
        >
          Thêm phòng ban
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={departments}
        loading={loading}
        rowKey="id"
      />

      <Modal
        title={editingDept ? "Sửa phòng ban" : "Thêm phòng ban"}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="branch"
            label="Chi nhánh"
            rules={[{ required: true, message: "Chọn chi nhánh!" }]}
          >
            <Select placeholder="Chọn chi nhánh">
              {branches.map((b) => (
                <Select.Option key={b.id} value={b.id}>
                  {b.name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item
            name="name"
            label="Tên phòng ban"
            rules={[{ required: true, message: "Nhập tên phòng ban!" }]}
          >
            <Input placeholder="VD: Phòng Kinh doanh" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
