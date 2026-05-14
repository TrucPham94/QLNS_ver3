import { Table, Button, Modal, Form, Input, Space, Popconfirm } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import useCRUD from "../../hooks/useCRUD";
import PageHeader from "../../components/common/PageHeader";

export default function BranchPage() {
  const {
    data: branches,
    loading,
    modalOpen,
    editing,
    form,
    openModal,
    closeModal,
    handleSubmit,
    handleDelete,
  } = useCRUD("/master/branches/");

  const columns = [
    { title: "Tên chi nhánh", dataIndex: "name" },
    { title: "Mã viết tắt", dataIndex: "code", width: 100 },
    { title: "Địa chỉ", dataIndex: "address" },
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
        title="Quản lý Chi nhánh"
        addLabel="Thêm chi nhánh"
        onAdd={() => openModal(null, { name: "", address: "" })}
      />

      <Table columns={columns} dataSource={branches} loading={loading} rowKey="id" />

      <Modal
        title={editing ? "Sửa chi nhánh" : "Thêm chi nhánh"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="name" label="Tên chi nhánh" rules={[{ required: true, message: "Nhập tên chi nhánh!" }]}>
            <Input placeholder="VD: Chi nhánh Hà Nội" />
          </Form.Item>
          <Form.Item name="code" label="Mã viết tắt" rules={[{ required: true, message: "Nhập mã viết tắt!" }]}>
            <Input placeholder="VD: HN, CT, LX..." maxLength={10} style={{ textTransform: "uppercase" }} />
          </Form.Item>
          <Form.Item name="address" label="Địa chỉ">
            <Input.TextArea rows={3} placeholder="Địa chỉ chi nhánh" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
