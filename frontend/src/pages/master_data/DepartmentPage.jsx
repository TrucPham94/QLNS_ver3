import { useEffect, useState } from "react";
import { Table, Button, Modal, Form, Input, Select, Space, Popconfirm } from "antd";
import api from "../../api/axiosConfig";
import useCRUD from "../../hooks/useCRUD";
import PageHeader from "../../components/common/PageHeader";

export default function DepartmentPage() {
  const [branches, setBranches] = useState([]);
  const {
    data: departments,
    loading,
    modalOpen,
    editing,
    form,
    openModal,
    closeModal,
    handleSubmit,
    handleDelete,
  } = useCRUD("/master/departments/");

  useEffect(() => {
    api.get("/master/branches/").then(({ data }) => setBranches(data));
  }, []);

  const columns = [
    { title: "Tên phòng ban", dataIndex: "name" },
    { title: "Chi nhánh", dataIndex: "branch_name" },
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
        title="Quản lý Phòng ban"
        addLabel="Thêm phòng ban"
        onAdd={() => openModal(null, { name: "", branch: null })}
      />

      <Table columns={columns} dataSource={departments} loading={loading} rowKey="id" />

      <Modal
        title={editing ? "Sửa phòng ban" : "Thêm phòng ban"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="branch" label="Chi nhánh" rules={[{ required: true, message: "Chọn chi nhánh!" }]}>
            <Select placeholder="Chọn chi nhánh">
              {branches.map((b) => (
                <Select.Option key={b.id} value={b.id}>{b.name}</Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="name" label="Tên phòng ban" rules={[{ required: true, message: "Nhập tên phòng ban!" }]}>
            <Input placeholder="VD: Phòng kinh doanh" />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
