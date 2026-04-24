import { useEffect, useState } from "react";
import {
  Table, Button, Modal, Form, Select, DatePicker, Input,
  Tag, Space, Popconfirm, message, Card, Row, Col,
} from "antd";
import { PlusOutlined, DeleteOutlined } from "@ant-design/icons";
import api from "../../api/axiosConfig";
import dayjs from "dayjs";

export default function SalaryAssignmentPage() {
  const [assignments, setAssignments]   = useState([]);
  const [structures, setStructures]     = useState([]);
  const [employees, setEmployees]       = useState([]);
  const [loading, setLoading]           = useState(false);
  const [modal, setModal]               = useState(false);
  const [form]                          = Form.useForm();

  const [filterStructure, setFilterStructure] = useState(null);
  const [search, setSearch]                   = useState("");

  const fetchData = async () => {
    setLoading(true);
    try {
      const [aRes, sRes, eRes] = await Promise.all([
        api.get("/salary/assignments/"),
        api.get("/salary/structures/?is_active=true"),
        api.get("/employees/?status=active"),
      ]);
      setAssignments(aRes.data);
      setStructures(sRes.data);
      setEmployees(eRes.data.results ?? eRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSave = async () => {
    const values = await form.validateFields();
    try {
      await api.post("/salary/assignments/", {
        ...values,
        effective_date: values.effective_date.format("YYYY-MM-DD"),
      });
      message.success("Đã gán cơ cấu lương");
      setModal(false);
      fetchData();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/salary/assignments/${id}/`);
      message.success("Đã xóa");
      fetchData();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const filtered = assignments.filter((a) => {
    if (filterStructure && a.structure !== filterStructure) return false;
    if (
      search &&
      !a.employee_name?.toLowerCase().includes(search.toLowerCase()) &&
      !a.employee_code?.toLowerCase().includes(search.toLowerCase())
    )
      return false;
    return true;
  });

  // Nhóm theo nhân viên, chỉ highlight record mới nhất (current)
  const latestByEmployee = {};
  assignments.forEach((a) => {
    if (
      !latestByEmployee[a.employee] ||
      a.effective_date > latestByEmployee[a.employee].effective_date
    ) {
      latestByEmployee[a.employee] = a;
    }
  });

  const columns = [
    { title: "Mã NV", dataIndex: "employee_code", width: 110 },
    { title: "Họ tên", dataIndex: "employee_name" },
    { title: "Vị trí", dataIndex: "employee_position" },
    { title: "Phòng ban", dataIndex: "employee_department" },
    {
      title: "Cơ cấu lương",
      dataIndex: "structure_name",
      render: (text, record) => (
        <Space>
          {text}
          {latestByEmployee[record.employee]?.id === record.id && (
            <Tag color="green" style={{ fontSize: 11 }}>Hiện tại</Tag>
          )}
        </Space>
      ),
    },
    {
      title: "Hiệu lực từ",
      dataIndex: "effective_date",
      width: 130,
      render: (val) => dayjs(val).format("DD/MM/YYYY"),
    },
    {
      title: "",
      key: "actions",
      width: 60,
      render: (_, record) => (
        <Popconfirm
          title="Xóa gán cơ cấu này?"
          onConfirm={() => handleDelete(record.id)}
          okText="Xóa" cancelText="Hủy"
        >
          <Button size="small" icon={<DeleteOutlined />} danger />
        </Popconfirm>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Gán cơ cấu lương</h2>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => { form.resetFields(); setModal(true); }}>
          Gán cơ cấu mới
        </Button>
      </div>

      <Card size="small" style={{ marginBottom: 16 }}>
        <Row gutter={12}>
          <Col span={8}>
            <Input
              placeholder="Tìm tên hoặc mã nhân viên..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              allowClear
            />
          </Col>
          <Col span={8}>
            <Select
              placeholder="Lọc theo cơ cấu lương"
              allowClear
              style={{ width: "100%" }}
              value={filterStructure}
              onChange={setFilterStructure}
              options={structures.map((s) => ({ value: s.id, label: s.name }))}
            />
          </Col>
        </Row>
      </Card>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={filtered}
        loading={loading}
        pagination={{ pageSize: 20 }}
        rowClassName={(record) =>
          latestByEmployee[record.employee]?.id === record.id ? "" : "opacity-50"
        }
      />

      <Modal
        title="Gán cơ cấu lương"
        open={modal}
        onOk={handleSave}
        onCancel={() => setModal(false)}
        okText="Lưu" cancelText="Hủy"
      >
        <Form form={form} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="employee" label="Nhân viên" rules={[{ required: true }]}>
            <Select
              showSearch
              placeholder="Chọn nhân viên..."
              optionFilterProp="label"
              options={employees.map((e) => ({
                value: e.id,
                label: `${e.employee_code} — ${e.full_name}`,
              }))}
            />
          </Form.Item>
          <Form.Item name="structure" label="Cơ cấu lương" rules={[{ required: true }]}>
            <Select
              placeholder="Chọn cơ cấu..."
              options={structures.map((s) => ({ value: s.id, label: s.name }))}
            />
          </Form.Item>
          <Form.Item name="effective_date" label="Ngày hiệu lực" rules={[{ required: true }]}>
            <DatePicker format="DD/MM/YYYY" style={{ width: "100%" }} />
          </Form.Item>
          <Form.Item name="note" label="Ghi chú">
            <Input.TextArea rows={2} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
