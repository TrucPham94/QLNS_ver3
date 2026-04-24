import { useEffect, useState } from "react";
import {
  Form,
  Input,
  Select,
  Button,
  Card,
  Row,
  Col,
  DatePicker,
  message,
} from "antd";
import { useNavigate } from "react-router-dom";
import api from "../../api/axiosConfig";

export default function ResignationFormPage() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const fetchEmployees = async () => {
    const { data } = await api.get(
      "/employees/?status=active&status=probation",
    );
    setEmployees(data);
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const payload = {
        ...values,
        submitted_date: values.submitted_date?.format("YYYY-MM-DD"),
        expected_last_date: values.expected_last_date?.format("YYYY-MM-DD"),
      };
      await api.post("/resignations/", payload);
      message.success("Tạo đơn nghỉ việc thành công!");
      navigate("/resignations");
    } catch (err) {
      console.log(err.response?.data);
      message.error("Có lỗi xảy ra!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 24,
        }}
      >
        <h2>Tạo đơn nghỉ việc</h2>
        <Button onClick={() => navigate("/resignations")}>Quay lại</Button>
      </div>

      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        <Card title="📋 Thông tin đơn nghỉ việc" style={{ marginBottom: 16 }}>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="employee"
                label="Nhân viên"
                rules={[{ required: true, message: "Chọn nhân viên!" }]}
              >
                <Select
                  showSearch
                  placeholder="Tìm nhân viên..."
                  filterOption={(input, option) =>
                    option.label.toLowerCase().includes(input.toLowerCase())
                  }
                  options={employees.map((e) => ({
                    value: e.id,
                    label: `${e.employee_code} - ${e.full_name}`,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="resignation_type"
                label="Loại nghỉ việc"
                rules={[{ required: true, message: "Chọn loại nghỉ!" }]}
              >
                <Select
                  options={[
                    { value: "voluntary", label: "Tự nguyện" },
                    { value: "contract_end", label: "Hết hợp đồng" },
                    { value: "terminated", label: "Sa thải" },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="submitted_date"
                label="Ngày nộp đơn"
                rules={[{ required: true, message: "Chọn ngày!" }]}
              >
                <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="expected_last_date"
                label="Ngày nghỉ dự kiến"
                rules={[{ required: true, message: "Chọn ngày!" }]}
              >
                <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                name="reason"
                label="Lý do nghỉ việc"
                rules={[{ required: true, message: "Nhập lý do!" }]}
              >
                <Input.TextArea rows={4} placeholder="Lý do nghỉ việc..." />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="note" label="Ghi chú">
                <Input.TextArea rows={2} placeholder="Ghi chú thêm nếu có..." />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Button type="primary" htmlType="submit" loading={loading} size="large">
          Tạo đơn nghỉ việc
        </Button>
      </Form>
    </div>
  );
}
