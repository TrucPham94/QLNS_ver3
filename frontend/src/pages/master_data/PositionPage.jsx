import { useEffect, useState } from "react";
import { Table, Button, Modal, Form, Input, Select, Space, Popconfirm, Tag } from "antd";
import api from "../../api/axiosConfig";
import useCRUD from "../../hooks/useCRUD";
import PageHeader from "../../components/common/PageHeader";

export default function PositionPage() {
  const [departments, setDepartments] = useState([]);
  const {
    data: positions,
    loading,
    modalOpen,
    editing,
    form,
    openModal,
    closeModal,
    handleSubmit,
    handleDelete,
  } = useCRUD("/master/positions/");

  useEffect(() => {
    api.get("/master/departments/").then(({ data }) => setDepartments(data));
  }, []);

  const columns = [
    { title: "Tên vị trí", dataIndex: "name" },
    { title: "Phòng ban", dataIndex: "department_name" },
    { title: "Chi nhánh", dataIndex: "branch_name" },
    {
      title: "Loại vị trí",
      dataIndex: "role",
      render: (role) => (
        <Tag color={role === "manager" ? "gold" : "blue"}>
          {role === "manager" ? "Quản lý" : "Nhân viên"}
        </Tag>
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
        title="Quản lý Vị trí"
        addLabel="Thêm vị trí"
        onAdd={() => openModal(null, { name: "", department: null, role: "employee" })}
      />

      <Table columns={columns} dataSource={positions} loading={loading} rowKey="id" />

      <Modal
        title={editing ? "Sửa vị trí" : "Thêm vị trí"}
        open={modalOpen}
        onCancel={closeModal}
        onOk={() => form.submit()}
        okText="Lưu"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item name="department" label="Phòng ban" rules={[{ required: true, message: "Chọn phòng ban!" }]}>
            <Select placeholder="Chọn phòng ban">
              {departments.map((d) => (
                <Select.Option key={d.id} value={d.id}>
                  {d.name} - {d.branch_name}
                </Select.Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="name" label="Tên vị trí" rules={[{ required: true, message: "Nhập tên vị trí!" }]}>
            <Input placeholder="VD: Nhân viên kinh doanh" />
          </Form.Item>
          <Form.Item name="role" label="Loại vị trí" rules={[{ required: true, message: "Chọn loại vị trí!" }]}>
            <Select options={[
              { value: "manager", label: "Quản lý" },
              { value: "employee", label: "Nhân viên" },
            ]} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
