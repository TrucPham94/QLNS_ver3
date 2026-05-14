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
import { useNavigate, useParams } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader";
import dayjs from "dayjs";
import api from "../../api/axiosConfig";

export default function CandidateFormPage() {
  const [branches, setBranches] = useState([]);
  const [positions, setPositions] = useState([]);
  const [filteredPositions, setFilteredPositions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const fetchMasterData = async () => {
    const [branchRes, positionRes] = await Promise.all([
      api.get("/master/branches/"),
      api.get("/master/positions/"),
    ]);
    setBranches(branchRes.data);
    setPositions(positionRes.data);
    return { branches: branchRes.data, positions: positionRes.data };
  };

  const fetchCandidate = async (allPositions, allBranches) => {
    const { data } = await api.get(`/recruitment/candidates/${id}/`);
    form.setFieldsValue({
      ...data,
      birth_date: data.birth_date ? dayjs(data.birth_date) : null,
    });
    const branch = allBranches.find((b) => b.id === data.branch);
    if (branch) {
      setFilteredPositions(
        allPositions.filter((p) => p.branch_name === branch.name),
      );
    }
  };

  useEffect(() => {
    const init = async () => {
      const { branches: allBranches, positions: allPositions } =
        await fetchMasterData();
      if (isEdit) {
        await fetchCandidate(allPositions, allBranches);
      }
    };
    init();
  }, []);

  const handleBranchChange = (branchId) => {
    form.setFieldValue("position", null);
    const branch = branches.find((b) => b.id === branchId);
    setFilteredPositions(
      positions.filter((p) => p.branch_name === branch?.name),
    );
  };

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const payload = {
        ...values,
        birth_date: values.birth_date?.format("YYYY-MM-DD"),
      };
      if (isEdit) {
        await api.patch(`/recruitment/candidates/${id}/`, payload);
        message.success("Cập nhật ứng viên thành công!");
        navigate(`/candidates/${id}`);
      } else {
        await api.post("/recruitment/candidates/", payload);
        message.success("Thêm ứng viên thành công!");
        navigate("/candidates");
      }
    } catch {
      message.error("Có lỗi xảy ra!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <PageHeader
        title={isEdit ? "✏️ Sửa thông tin ứng viên" : "Thêm ứng viên mới"}
        lg
        extra={
          <Button
            onClick={() =>
              navigate(isEdit ? `/candidates/${id}` : "/candidates")
            }
          >
            Quay lại
          </Button>
        }
      />

      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        {/* Thông tin ứng tuyển */}
        <Card title="Thông tin ứng tuyển" style={{ marginBottom: 16 }}>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="branch"
                label="Nơi ứng tuyển"
                rules={[{ required: true, message: "Chọn nơi ứng tuyển!" }]}
              >
                <Select
                  placeholder="Chọn chi nhánh"
                  options={branches.map((b) => ({
                    value: b.id,
                    label: b.name,
                  }))}
                  onChange={handleBranchChange}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="position"
                label="Vị trí ứng tuyển"
                rules={[{ required: true, message: "Chọn vị trí!" }]}
              >
                <Select
                  placeholder="Chọn vị trí"
                  options={filteredPositions.map((p) => ({
                    value: p.id,
                    label: p.name,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="source"
                label="Nguồn ứng tuyển"
                rules={[{ required: true, message: "Chọn nguồn!" }]}
              >
                <Select
                  placeholder="Chọn nguồn"
                  options={[
                    { value: "facebook", label: "Facebook" },
                    { value: "website", label: "Website" },
                    { value: "referral", label: "Giới thiệu" },
                    { value: "walk_in", label: "Tự đến" },
                    { value: "other", label: "Khác" },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* Thông tin cá nhân */}
        <Card title="Thông tin cá nhân" style={{ marginBottom: 16 }}>
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="full_name"
                label="Họ tên"
                rules={[{ required: true, message: "Nhập họ tên!" }]}
              >
                <Input placeholder="Nguyễn Văn A" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="gender"
                label="Giới tính"
                rules={[{ required: true, message: "Chọn giới tính!" }]}
              >
                <Select
                  placeholder="Chọn giới tính"
                  options={[
                    { value: "male", label: "Nam" },
                    { value: "female", label: "Nữ" },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="birth_date"
                label="Ngày sinh"
                rules={[{ required: true, message: "Chọn ngày sinh!" }]}
              >
                <DatePicker
                  style={{ width: "100%" }}
                  format="DD/MM/YYYY"
                  placeholder="DD/MM/YYYY"
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="phone"
                label="Số điện thoại"
                rules={[{ required: true, message: "Nhập số điện thoại!" }]}
              >
                <Input placeholder="0909xxxxxx" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="email" label="Email">
                <Input placeholder="example@gmail.com" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="education"
                label="Trình độ văn hóa"
                rules={[{ required: true, message: "Chọn trình độ!" }]}
              >
                <Select
                  placeholder="Chọn trình độ"
                  options={[
                    { value: "thpt", label: "THPT" },
                    { value: "trung_cap", label: "Trung cấp" },
                    { value: "cao_dang", label: "Cao đẳng" },
                    { value: "dai_hoc", label: "Đại học" },
                    { value: "sau_dai_hoc", label: "Sau đại học" },
                    { value: "khac", label: "Khác" },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item
                name="current_address"
                label="Nơi ở hiện tại"
                rules={[{ required: true, message: "Nhập nơi ở hiện tại!" }]}
              >
                <Input.TextArea rows={2} placeholder="Địa chỉ hiện tại" />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="note" label="Ghi chú">
                <Input.TextArea rows={2} placeholder="Ghi chú thêm nếu có" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Button type="primary" htmlType="submit" loading={loading} size="large">
          {isEdit ? "Cập nhật" : "Lưu ứng viên"}
        </Button>
      </Form>
    </div>
  );
}
