import { useEffect, useState } from "react";
import { Form, message } from "antd";
import api from "../api/axiosConfig";

export default function useCRUD(endpoint) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(endpoint);
      setData(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openModal = (record = null, defaults = {}) => {
    setEditing(record);
    form.setFieldsValue(record || defaults);
    setModalOpen(true);
  };

  const closeModal = () => setModalOpen(false);

  const handleSubmit = async (values, { successCreate, successUpdate } = {}) => {
    try {
      if (editing) {
        await api.put(`${endpoint}${editing.id}/`, values);
        message.success(successUpdate || "Cập nhật thành công!");
      } else {
        await api.post(endpoint, values);
        message.success(successCreate || "Thêm thành công!");
      }
      setModalOpen(false);
      fetchData();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`${endpoint}${id}/`);
      message.success("Đã xóa!");
      fetchData();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  return {
    data,
    loading,
    modalOpen,
    editing,
    form,
    fetchData,
    openModal,
    closeModal,
    handleSubmit,
    handleDelete,
  };
}
