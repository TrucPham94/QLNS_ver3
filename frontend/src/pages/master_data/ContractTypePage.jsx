import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Space,
  Popconfirm,
  message,
  Tag,
  Switch,
} from "antd";
import { PlusOutlined } from "@ant-design/icons";
import api from "../../api/axiosConfig";

export default function ContractTypePage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/master/contract-types/");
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
    form.setFieldsValue(record || { name: "", review_days: 0 });
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    try {
      if (editing) {
        await api.put(`/master/contract-types/${editing.id}/`, values);
        message.success("Cập nhật thành công!");
      } else {
        await api.post("/master/contract-types/", values);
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
      await api.delete(`/master/contract-types/${id}/`);
      message.success("Đã xóa!");
      fetchData();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const columns = [
    {
      title: "Loại hợp đồng",
      dataIndex: "name",
      render: (n) => <strong>{n}</strong>,
    },
    {
      title: "Thời gian đánh giá",
      dataIndex: "review_days",
      render: (days) =>
        days > 0 ? (
          <Tag color="blue">{days} ngày</Tag>
        ) : (
          <Tag color="default">Không có</Tag>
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
        <h2>Loại hợp đồng</h2>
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
        title={editing ? "Sửa loại hợp đồng" : "Thêm loại hợp đồng"}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label="Tên loại hợp đồng"
            rules={[{ required: true, message: "Nhập tên!" }]}
          >
            <Input placeholder="VD: Thử việc, Học việc, HĐLĐ 1 năm..." />
          </Form.Item>
          <Form.Item
            name="review_days"
            label="Số ngày đánh giá lại"
            help="Số ngày kể từ ngày bắt đầu sẽ cần đánh giá lại hợp đồng. Nhập 0 nếu không cần."
          >
            <InputNumber
              min={0}
              style={{ width: "100%" }}
              placeholder="VD: 60, 90, 365..."
              addonAfter="ngày"
            />
          </Form.Item>
          <Form.Item
            name="has_insurance"
            label="Có bảo hiểm"
            valuePropName="checked"
          >
            <Switch checkedChildren="Có" unCheckedChildren="Không" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
