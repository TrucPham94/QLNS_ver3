import { Table, Button, Modal, Form, Input, Space, Popconfirm } from "antd";
import useCRUD from "../../hooks/useCRUD";
import PageHeader from "../../components/common/PageHeader";

export default function WorkGroupPage() {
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
  } = useCRUD("/master/work-groups/");

  const columns = [
    { title: "Nhóm công việc", dataIndex: "name" },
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
        title="Nhóm công việc"
        addLabel="Thêm"
        onAdd={() => openModal(null, { name: "" })}
      />

      <Table columns={columns} dataSource={data} loading={loading} rowKey="id" />

      <Modal
        title={editing ? "Sửa nhóm công việc" : "Thêm nhóm công việc"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Tên nhóm công việc" rules={[{ required: true, message: "Nhập tên!" }]}>
            <Input placeholder="VD: Nhân viên, Quản lý..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
