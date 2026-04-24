import { useEffect, useState } from "react";
import {
  Button, Card, Tag, Space, Modal, Form, Input, InputNumber,
  Switch, Popconfirm, message, Collapse, Table, Tooltip, Breadcrumb, Spin, Empty,
} from "antd";
import {
  ArrowLeftOutlined, PlusOutlined, EditOutlined, DeleteOutlined,
} from "@ant-design/icons";
import { useParams, useNavigate } from "react-router-dom";
import api from "../../api/axiosConfig";

const { Panel } = Collapse;

export default function SalaryStructureDetailPage() {
  const { id }    = useParams();
  const navigate  = useNavigate();

  const [structure, setStructure] = useState(null);
  const [loading, setLoading]     = useState(false);

  // Modals
  const [sectionModal, setSectionModal] = useState(false);
  const [editingSection, setEditingSection] = useState(null);
  const [sectionForm] = Form.useForm();

  const [itemModal, setItemModal]     = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [currentSection, setCurrentSection] = useState(null);
  const [itemForm] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/salary/structures/${id}/`);
      setStructure(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, [id]);

  // ---- Section CRUD ----
  const openSectionCreate = () => {
    setEditingSection(null);
    sectionForm.resetFields();
    setSectionModal(true);
  };

  const openSectionEdit = (section) => {
    setEditingSection(section);
    sectionForm.setFieldsValue({ code: section.code, name: section.name, order: section.order });
    setSectionModal(true);
  };

  const handleSaveSection = async () => {
    const values = await sectionForm.validateFields();
    try {
      if (editingSection) {
        await api.put(`/salary/sections/${editingSection.id}/`, { ...values, structure: id });
        message.success("Đã cập nhật mục");
      } else {
        await api.post("/salary/sections/", { ...values, structure: id });
        message.success("Đã thêm mục");
      }
      setSectionModal(false);
      fetchData();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleDeleteSection = async (sectionId) => {
    try {
      await api.delete(`/salary/sections/${sectionId}/`);
      message.success("Đã xóa mục");
      fetchData();
    } catch {
      message.error("Không thể xóa!");
    }
  };

  // ---- Item CRUD ----
  const openItemCreate = (section) => {
    setCurrentSection(section);
    setEditingItem(null);
    itemForm.resetFields();
    setItemModal(true);
  };

  const openItemEdit = (item, section) => {
    setCurrentSection(section);
    setEditingItem(item);
    itemForm.setFieldsValue({
      code: item.code,
      name: item.name,
      order: item.order,
      parent: item.parent || null,
      is_kpi: item.is_kpi,
      target_value: item.target_value,
      target_unit: item.target_unit,
      max_bonus: item.max_bonus,
    });
    setItemModal(true);
  };

  const handleSaveItem = async () => {
    const values = await itemForm.validateFields();
    const payload = { ...values, section: currentSection.id };
    try {
      if (editingItem) {
        await api.put(`/salary/items/${editingItem.id}/`, payload);
        message.success("Đã cập nhật dòng");
      } else {
        await api.post("/salary/items/", payload);
        message.success("Đã thêm dòng");
      }
      setItemModal(false);
      fetchData();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleDeleteItem = async (itemId) => {
    try {
      await api.delete(`/salary/items/${itemId}/`);
      message.success("Đã xóa dòng");
      fetchData();
    } catch {
      message.error("Không thể xóa!");
    }
  };

  // ---- Flatten tree for Table ----
  const flattenItems = (items, depth = 0) => {
    const result = [];
    for (const item of items) {
      result.push({ ...item, _depth: depth });
      if (item.children?.length) {
        result.push(...flattenItems(item.children, depth + 1));
      }
    }
    return result;
  };

  const itemColumns = (section) => [
    {
      title: "Mã",
      dataIndex: "code",
      width: 80,
      render: (code, record) => (
        <span style={{ paddingLeft: record._depth * 20 }}>
          {record._depth > 0 && <span style={{ color: "#ccc", marginRight: 4 }}>└</span>}
          {code}
        </span>
      ),
    },
    { title: "Tên dòng", dataIndex: "name" },
    {
      title: "KPI",
      dataIndex: "is_kpi",
      width: 60,
      render: (val) => val ? <Tag color="blue">KPI</Tag> : null,
    },
    {
      title: "Mục tiêu",
      dataIndex: "target_value",
      width: 120,
      render: (val, record) =>
        val != null
          ? `${Number(val).toLocaleString("vi-VN")} ${record.target_unit || ""}`
          : "—",
    },
    {
      title: "Thưởng tối đa",
      dataIndex: "max_bonus",
      width: 130,
      render: (val) =>
        val != null ? `${Number(val).toLocaleString("vi-VN")} ₫` : "—",
    },
    {
      title: "",
      key: "actions",
      width: 100,
      render: (_, record) => (
        <Space size={4}>
          <Tooltip title="Thêm dòng con">
            <Button
              size="small" icon={<PlusOutlined />}
              onClick={() => {
                setCurrentSection(section);
                setEditingItem(null);
                itemForm.resetFields();
                itemForm.setFieldsValue({ parent: record.id, order: 0 });
                setItemModal(true);
              }}
            />
          </Tooltip>
          <Button size="small" icon={<EditOutlined />} onClick={() => openItemEdit(record, section)} />
          <Popconfirm title="Xóa dòng này?" onConfirm={() => handleDeleteItem(record.id)} okText="Xóa" cancelText="Hủy">
            <Button size="small" icon={<DeleteOutlined />} danger />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  if (loading) return <Spin style={{ display: "block", margin: "60px auto" }} />;
  if (!structure) return null;

  const sortedSections = [...(structure.sections || [])].sort((a, b) => a.order - b.order);

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => navigate("/salary/structures")} />
        <div style={{ flex: 1 }}>
          <Breadcrumb items={[{ title: "Cơ cấu lương" }, { title: structure.name }]} />
        </div>
        <Tag color={structure.is_active ? "green" : "default"} style={{ fontSize: 13 }}>
          {structure.is_active ? "Đang áp dụng" : "Không áp dụng"}
        </Tag>
        <Button type="primary" icon={<PlusOutlined />} onClick={openSectionCreate}>
          Thêm mục
        </Button>
      </div>

      {structure.description && (
        <Card size="small" style={{ marginBottom: 16, background: "#f5f5f5", border: "none" }}>
          {structure.description}
        </Card>
      )}

      {/* Sections */}
      {sortedSections.length === 0 ? (
        <Empty description="Chưa có mục nào — nhấn 'Thêm mục' để bắt đầu" />
      ) : (
        <Collapse defaultActiveKey={sortedSections.map((s) => s.id)} accordion={false}>
          {sortedSections.map((section) => {
            const flatItems = flattenItems(section.items || []);
            return (
              <Panel
                key={section.id}
                header={
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <Tag color="blue">{section.code}</Tag>
                    <strong>{section.name}</strong>
                    <span style={{ color: "#aaa", fontSize: 12 }}>
                      ({flatItems.length} dòng)
                    </span>
                  </div>
                }
                extra={
                  <Space onClick={(e) => e.stopPropagation()}>
                    <Button size="small" icon={<PlusOutlined />} onClick={() => openItemCreate(section)}>
                      Thêm dòng
                    </Button>
                    <Button size="small" icon={<EditOutlined />} onClick={() => openSectionEdit(section)} />
                    <Popconfirm
                      title="Xóa mục này và toàn bộ dòng bên trong?"
                      onConfirm={() => handleDeleteSection(section.id)}
                      okText="Xóa" cancelText="Hủy"
                    >
                      <Button size="small" icon={<DeleteOutlined />} danger />
                    </Popconfirm>
                  </Space>
                }
              >
                {flatItems.length === 0 ? (
                  <Empty description="Chưa có dòng nào" style={{ padding: 16 }} />
                ) : (
                  <Table
                    rowKey="id"
                    size="small"
                    columns={itemColumns(section)}
                    dataSource={flatItems}
                    pagination={false}
                    showHeader={flatItems.length > 0}
                  />
                )}
              </Panel>
            );
          })}
        </Collapse>
      )}

      {/* Modal Section */}
      <Modal
        title={editingSection ? "Chỉnh sửa mục" : "Thêm mục mới"}
        open={sectionModal}
        onOk={handleSaveSection}
        onCancel={() => setSectionModal(false)}
        okText="Lưu" cancelText="Hủy"
      >
        <Form form={sectionForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="code" label="Mã mục (I, II, III...)" rules={[{ required: true }]}>
            <Input placeholder="I" />
          </Form.Item>
          <Form.Item name="name" label="Tên mục" rules={[{ required: true }]}>
            <Input placeholder="Lương cơ bản / KPIs / Phụ cấp..." />
          </Form.Item>
          <Form.Item name="order" label="Thứ tự" rules={[{ required: true }]}>
            <InputNumber min={0} style={{ width: "100%" }} />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal Item */}
      <Modal
        title={editingItem ? "Chỉnh sửa dòng" : "Thêm dòng mới"}
        open={itemModal}
        onOk={handleSaveItem}
        onCancel={() => setItemModal(false)}
        okText="Lưu" cancelText="Hủy"
        width={600}
      >
        <Form form={itemForm} layout="vertical" style={{ marginTop: 16 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Form.Item name="code" label="Mã dòng (1, 1.1, 1.2...)" rules={[{ required: true }]}>
              <Input placeholder="1.1" />
            </Form.Item>
            <Form.Item name="order" label="Thứ tự" rules={[{ required: true }]}>
              <InputNumber min={0} style={{ width: "100%" }} />
            </Form.Item>
          </div>
          <Form.Item name="name" label="Tên dòng" rules={[{ required: true }]}>
            <Input placeholder="Lương vị trí / Doanh số / PC đi lại..." />
          </Form.Item>
          <Form.Item name="parent" label="Dòng cha (nếu là dòng con)">
            <InputNumber min={1} style={{ width: "100%" }} placeholder="ID dòng cha (để trống nếu là dòng gốc)" />
          </Form.Item>
          <Form.Item name="is_kpi" label="Là KPI" valuePropName="checked" initialValue={false}>
            <Switch checkedChildren="KPI" unCheckedChildren="Không" />
          </Form.Item>
          <Form.Item
            noStyle
            shouldUpdate={(prev, cur) => prev.is_kpi !== cur.is_kpi}
          >
            {({ getFieldValue }) =>
              getFieldValue("is_kpi") && (
                <div style={{ background: "#f6ffed", padding: 12, borderRadius: 6, marginBottom: 12 }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12 }}>
                    <Form.Item name="target_value" label="Mục tiêu" style={{ margin: 0 }}>
                      <InputNumber min={0} style={{ width: "100%" }} placeholder="100" />
                    </Form.Item>
                    <Form.Item name="target_unit" label="Đơn vị" style={{ margin: 0 }}>
                      <Input placeholder="VNĐ / khách / %" />
                    </Form.Item>
                    <Form.Item name="max_bonus" label="Thưởng tối đa (₫)" style={{ margin: 0 }}>
                      <InputNumber min={0} style={{ width: "100%" }} placeholder="2000000" />
                    </Form.Item>
                  </div>
                </div>
              )
            }
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
