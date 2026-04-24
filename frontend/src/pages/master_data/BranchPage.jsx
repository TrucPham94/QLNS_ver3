import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  Space,
  Popconfirm,
  message,
} from "antd";
import { PlusOutlined } from "@ant-design/icons";
import api from "../../api/axiosConfig";

export default function BranchPage() {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingBranch, setEditingBranch] = useState(null);
  const [form] = Form.useForm();

  const fetchBranches = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/master/branches/");
      setBranches(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBranches();
  }, []);

  const handleOpenModal = (branch = null) => {
    setEditingBranch(branch);
    form.setFieldsValue(branch || { name: "", address: "" });
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    try {
      if (editingBranch) {
        await api.put(`/master/branches/${editingBranch.id}/`, values);
        message.success("Cập nhật chi nhánh thành công!");
      } else {
        await api.post("/master/branches/", values);
        message.success("Thêm chi nhánh thành công!");
      }
      setModalOpen(false);
      fetchBranches();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/master/branches/${id}/`);
      message.success("Đã xóa chi nhánh!");
      fetchBranches();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const columns = [
    { title: "Tên chi nhánh", dataIndex: "name" },
    { title: "Mã viết tắt", dataIndex: "code", width: 100 },
    { title: "Địa chỉ", dataIndex: "address" },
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
        <h2>Quản lý Chi nhánh</h2>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => handleOpenModal()}
        >
          Thêm chi nhánh
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={branches}
        loading={loading}
        rowKey="id"
      />

      <Modal
        title={editingBranch ? "Sửa chi nhánh" : "Thêm chi nhánh"}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label="Tên chi nhánh"
            rules={[{ required: true, message: "Nhập tên chi nhánh!" }]}
          >
            <Input placeholder="VD: Chi nhánh Hà Nội" />
          </Form.Item>
          <Form.Item
            name="code"
            label="Mã viết tắt"
            rules={[{ required: true, message: "Nhập mã viết tắt!" }]}
          >
            <Input
              placeholder="VD: HN, CT, LX..."
              maxLength={10}
              style={{ textTransform: "uppercase" }}
            />
          </Form.Item>
          <Form.Item name="address" label="Địa chỉ">
            <Input.TextArea rows={3} placeholder="Địa chỉ chi nhánh" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
