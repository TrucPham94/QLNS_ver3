import { useEffect, useState } from "react";
import {
  Table, Button, Modal, Form, Input, Switch, Tag, Space, Tooltip, message, Popconfirm,
} from "antd";
import {
  PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, PoweroffOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import api from "../../api/axiosConfig";

export default function SalaryStructurePage() {
  const [structures, setStructures] = useState([]);
  const [loading, setLoading]       = useState(false);
  const [modal, setModal]           = useState(false);
  const [editing, setEditing]       = useState(null);
  const [form]                      = Form.useForm();
  const navigate                    = useNavigate();

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/salary/structures/");
      setStructures(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const openCreate = () => {
    setEditing(null);
    form.resetFields();
    setModal(true);
  };

  const openEdit = (record) => {
    setEditing(record);
    form.setFieldsValue({ name: record.name, description: record.description });
    setModal(true);
  };

  const handleSave = async () => {
    const values = await form.validateFields();
    try {
      if (editing) {
        await api.put(`/salary/structures/${editing.id}/`, values);
        message.success("Đã cập nhật cơ cấu lương");
      } else {
        await api.post("/salary/structures/", values);
        message.success("Đã tạo cơ cấu lương mới");
      }
      setModal(false);
      fetchData();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/salary/structures/${id}/`);
      message.success("Đã xóa");
      fetchData();
    } catch {
      message.error("Không thể xóa — có thể đang được sử dụng");
    }
  };

  const handleToggle = async (record) => {
    try {
      const { data } = await api.post(`/salary/structures/${record.id}/toggle_active/`);
      message.success(data.message);
      fetchData();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const columns = [
    {
      title: "Tên cơ cấu lương",
      dataIndex: "name",
      key: "name",
      render: (text, record) => (
        <Button type="link" onClick={() => navigate(`/salary/structures/${record.id}`)}>
          {text}
        </Button>
      ),
    },
    { title: "Mô tả", dataIndex: "description", key: "description", ellipsis: true },
    {
      title: "Trạng thái",
      dataIndex: "is_active",
      key: "is_active",
      width: 130,
      render: (val) => (
        <Tag color={val ? "green" : "default"}>{val ? "Đang áp dụng" : "Không áp dụng"}</Tag>
      ),
    },
    {
      title: "Ngày tạo",
      dataIndex: "created_at",
      key: "created_at",
      width: 140,
      render: (val) => new Date(val).toLocaleDateString("vi-VN"),
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 160,
      render: (_, record) => (
        <Space>
          <Tooltip title="Xem chi tiết">
            <Button
              size="small" icon={<EyeOutlined />}
              onClick={() => navigate(`/salary/structures/${record.id}`)}
            />
          </Tooltip>
          <Tooltip title="Chỉnh sửa">
            <Button size="small" icon={<EditOutlined />} onClick={() => openEdit(record)} />
          </Tooltip>
          <Tooltip title={record.is_active ? "Vô hiệu hóa" : "Kích hoạt"}>
            <Button
              size="small"
              icon={<PoweroffOutlined />}
              type={record.is_active ? "default" : "primary"}
              onClick={() => handleToggle(record)}
            />
          </Tooltip>
          <Popconfirm
            title="Xóa cơ cấu lương này?"
            onConfirm={() => handleDelete(record.id)}
            okText="Xóa" cancelText="Hủy"
          >
            <Button size="small" icon={<DeleteOutlined />} danger />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Cơ cấu lương</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={openCreate}>
          Thêm cơ cấu
        </Button>
      </div>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={structures}
        loading={loading}
        pagination={{ pageSize: 20 }}
      />

      <Modal
        title={editing ? "Chỉnh sửa cơ cấu lương" : "Thêm cơ cấu lương mới"}
        open={modal}
        onOk={handleSave}
        onCancel={() => setModal(false)}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="name" label="Tên cơ cấu lương" rules={[{ required: true }]}>
            <Input placeholder="VD: Nhân viên Kinh doanh, Nhân viên Kho..." />
          </Form.Item>
          <Form.Item name="description" label="Mô tả">
            <Input.TextArea rows={3} placeholder="Mô tả ngắn về cơ cấu này..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
