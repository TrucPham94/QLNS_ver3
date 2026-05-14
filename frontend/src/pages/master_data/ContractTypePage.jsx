import { Table, Button, Modal, Form, Input, InputNumber, Space, Popconfirm, Tag, Switch } from "antd";
import useCRUD from "../../hooks/useCRUD";
import PageHeader from "../../components/common/PageHeader";

export default function ContractTypePage() {
  const {
    data,
    loading,
    modalOpen,
    editing,
    form,
    openModal,
    closeModal,
    handleSubmit,
    handleDelete,
  } = useCRUD("/master/contract-types/");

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
          <Button size="small" onClick={() => openModal(record)}>Sửa</Button>
          <Popconfirm title="Xác nhận xóa?" onConfirm={() => handleDelete(record.id)}>
            <Button size="small" danger>Xóa</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <PageHeader
        title="Loại hợp đồng"
        addLabel="Thêm"
        onAdd={() => openModal(null, { name: "", review_days: 0 })}
      />

      <Table columns={columns} dataSource={data} loading={loading} rowKey="id" />

      <Modal
        title={editing ? "Sửa loại hợp đồng" : "Thêm loại hợp đồng"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Tên loại hợp đồng" rules={[{ required: true, message: "Nhập tên!" }]}>
            <Input placeholder="VD: Thử việc, Học việc, HĐLĐ 1 năm..." />
          </Form.Item>
          <Form.Item
            name="review_days"
            label="Số ngày đánh giá lại"
            help="Số ngày kể từ ngày bắt đầu sẽ cần đánh giá lại hợp đồng. Nhập 0 nếu không cần."
          >
            <InputNumber min={0} style={{ width: "100%" }} placeholder="VD: 60, 90, 365..." addonAfter="ngày" />
          </Form.Item>
          <Form.Item name="has_insurance" label="Có bảo hiểm" valuePropName="checked">
            <Switch checkedChildren="Có" unCheckedChildren="Không" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
