import { useEffect, useState } from "react";
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  DatePicker,
  Switch,
  Space,
  Popconfirm,
  message,
  Tag,
} from "antd";
import { PlusOutlined } from "@ant-design/icons";
import api from "../../api/axiosConfig";
import dayjs from "dayjs";

export default function HolidayPage() {
  const [holidays, setHolidays] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const fetchHolidays = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/master/holidays/");
      setHolidays(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHolidays();
  }, []);

  const handleOpenModal = (record = null) => {
    setEditing(record);
    form.setFieldsValue(
      record
        ? { ...record, date: dayjs(record.date) }
        : { name: "", is_recurring: true },
    );
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    try {
      const payload = {
        ...values,
        date: values.date?.format("YYYY-MM-DD"),
      };
      if (editing) {
        await api.put(`/master/holidays/${editing.id}/`, payload);
        message.success("Cập nhật thành công!");
      } else {
        await api.post("/master/holidays/", payload);
        message.success("Thêm thành công!");
      }
      setModalOpen(false);
      fetchHolidays();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/master/holidays/${id}/`);
      message.success("Đã xóa!");
      fetchHolidays();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const columns = [
    {
      title: "Tên ngày lễ",
      dataIndex: "name",
      render: (n) => <strong>{n}</strong>,
    },
    {
      title: "Ngày",
      dataIndex: "date",
      render: (d) => dayjs(d).format("DD/MM/YYYY"),
      sorter: (a, b) => dayjs(a.date).unix() - dayjs(b.date).unix(),
    },
    {
      title: "Thứ",
      dataIndex: "date",
      render: (d) => {
        const days = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
        return <Tag>{days[dayjs(d).day()]}</Tag>;
      },
    },
    {
      title: "Lặp lại hàng năm",
      dataIndex: "is_recurring",
      render: (v) =>
        v ? <Tag color="green">Có</Tag> : <Tag color="default">Không</Tag>,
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
        <h2>Quản lý Ngày lễ</h2>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => handleOpenModal()}
        >
          Thêm ngày lễ
        </Button>
      </div>

      <Table
        columns={columns}
        dataSource={holidays}
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 20 }}
      />

      <Modal
        title={editing ? "Sửa ngày lễ" : "Thêm ngày lễ"}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="name"
            label="Tên ngày lễ"
            rules={[{ required: true, message: "Nhập tên ngày lễ!" }]}
          >
            <Input placeholder="VD: Tết Nguyên Đán, 30/4, 1/5..." />
          </Form.Item>
          <Form.Item
            name="date"
            label="Ngày"
            rules={[{ required: true, message: "Chọn ngày!" }]}
          >
            <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item
            name="is_recurring"
            label="Lặp lại hàng năm"
            valuePropName="checked"
          >
            <Switch checkedChildren="Có" unCheckedChildren="Không" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
