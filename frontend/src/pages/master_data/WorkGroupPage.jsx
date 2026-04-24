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

export default function WorkGroupPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/master/work-groups/");
      setData(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (record = null) => {
    setEditing(record);
    form.setFieldsValue(record || { name: "" });
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    try {
      if (editing) {
        await api.put(`/master/work-groups/${editing.id}/`, values);
        message.success("Cập nhật thành công!");
      } else {
        await api.post("/master/work-groups/", values);
        message.success("Thêm thành công!");
      }
      setModalOpen(false);
      fetchData();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/master/work-groups/${id}/`);
      message.success("Đã xóa!");
      fetchData();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const columns = [
    { title: "Nhóm công việc", dataIndex: "name" },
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
        <h2>Nhóm công việc</h2>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => handleOpenModal()}
        >
          Thêm
        </Button>
      </div>
      <Table
        columns={columns}
        dataSource={data}
        loading={loading}
        rowKey="id"
      />
      <Modal
        title={editing ? "Sửa nhóm công việc" : "Thêm nhóm công việc"}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label="Tên nhóm công việc"
            rules={[{ required: true, message: "Nhập tên!" }]}
          >
            <Input placeholder="VD: Nhân viên, Quản lý..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
