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
  Divider,
} from "antd";
import { useNavigate, useParams } from "react-router-dom";
import dayjs from "dayjs";
import api from "../../api/axiosConfig";

const RELATION_OPTIONS = [
  { value: "parent", label: "Cha/Mẹ" },
  { value: "sibling", label: "Anh/Chị/Em" },
  { value: "spouse", label: "Vợ/Chồng" },
  { value: "child", label: "Con" },
  { value: "other", label: "Khác" },
];

export default function EmployeeFormPage() {
  const [branches, setBranches] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [contractTypes, setContractTypes] = useState([]);
  const [workGroups, setWorkGroups] = useState([]);
  const [filteredPositions, setFilteredPositions] = useState([]);
  const [filteredDepartments, setFilteredDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = !!id;

  const fetchMasterData = async () => {
    const [branchRes, deptRes, posRes, contractRes, workRes] =
      await Promise.all([
        api.get("/master/branches/"),
        api.get("/master/departments/"),
        api.get("/master/positions/"),
        api.get("/master/contract-types/"),
        api.get("/master/work-groups/"),
      ]);
    setBranches(branchRes.data);
    setDepartments(deptRes.data);
    setPositions(posRes.data);
    setContractTypes(contractRes.data);
    setWorkGroups(workRes.data);
    return {
      branches: branchRes.data,
      departments: deptRes.data,
      positions: posRes.data,
    };
  };

  const fetchEmployee = async (allDepts, allPositions, allBranches) => {
    const { data } = await api.get(`/employees/${id}/`);
    form.setFieldsValue({
      ...data,
      birth_date: data.birth_date ? dayjs(data.birth_date) : null,
      id_issue_date: data.id_issue_date ? dayjs(data.id_issue_date) : null,
      start_date: data.start_date ? dayjs(data.start_date) : null,
    });
    const branch = allBranches.find((b) => b.id === data.branch);
    if (branch) {
      setFilteredDepartments(allDepts.filter((d) => d.branch === data.branch));
      setFilteredPositions(
        allPositions.filter((p) => p.branch_name === branch.name),
      );
    }
  };

  useEffect(() => {
    const init = async () => {
      const {
        branches: allBranches,
        departments: allDepts,
        positions: allPos,
      } = await fetchMasterData();
      if (isEdit) await fetchEmployee(allDepts, allPos, allBranches);
    };
    init();
  }, []);

  const handleBranchChange = (branchId) => {
    form.setFieldsValue({ department: null, position: null });
    const branch = branches.find((b) => b.id === branchId);
    setFilteredDepartments(departments.filter((d) => d.branch === branchId));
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
        id_issue_date: values.id_issue_date?.format("YYYY-MM-DD"),
        start_date: values.start_date?.format("YYYY-MM-DD"),
      };
      if (isEdit) {
        await api.patch(`/employees/${id}/`, payload);
        message.success("Cập nhật nhân viên thành công!");
        navigate(`/employees/${id}`);
      } else {
        await api.post("/employees/", payload);
        message.success("Thêm nhân viên thành công!");
        navigate("/employees");
      }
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
        <h2>{isEdit ? "✏️ Sửa thông tin nhân viên" : "Thêm nhân viên mới"}</h2>
        <Button
          onClick={() => navigate(isEdit ? `/employees/${id}` : "/employees")}
        >
          Quay lại
        </Button>
      </div>

      <Form form={form} layout="vertical" onFinish={handleSubmit}>
        {/* Header */}
        <Card title="📋 Thông tin chung" style={{ marginBottom: 16 }}>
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
                name="request_number"
                label="Số phiếu đề nghị tuyển dụng"
              >
                <Input placeholder="Số phiếu..." />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="decision_number"
                label="Số thông báo điều chuyển/quyết định"
              >
                <Input placeholder="Số thông báo..." />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="start_date"
                label="Ngày bắt đầu quá trình"
                rules={[{ required: true, message: "Chọn ngày!" }]}
              >
                <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* Phần A */}
        <Card
          title="👤 Phần A — Thông tin nhân viên"
          style={{ marginBottom: 16 }}
          styles={{ header: { background: "#f6ffed" } }}
        >
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="gender"
                label="Giới tính"
                rules={[{ required: true, message: "Chọn giới tính!" }]}
              >
                <Select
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
                <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="hometown"
                label="Quê quán"
                rules={[{ required: true, message: "Nhập quê quán!" }]}
              >
                <Input placeholder="Xã, Huyện, Tỉnh..." />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="ethnicity"
                label="Dân tộc"
                rules={[{ required: true, message: "Nhập dân tộc!" }]}
              >
                <Input placeholder="Kinh, Khmer..." />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="nationality"
                label="Quốc tịch"
                rules={[{ required: true, message: "Nhập quốc tịch!" }]}
              >
                <Input placeholder="Việt Nam" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="marital_status"
                label="Tình trạng hôn nhân"
                rules={[{ required: true, message: "Chọn tình trạng!" }]}
              >
                <Select
                  options={[
                    { value: "single", label: "Độc thân" },
                    { value: "married", label: "Đã kết hôn" },
                    { value: "divorced", label: "Đã ly hôn" },
                    { value: "widowed", label: "Góa" },
                  ]}
                />
              </Form.Item>
            </Col>

            <Divider orientation="left">CMND/CCCD</Divider>

            <Col span={8}>
              <Form.Item name="id_card" label="CMND">
                <Input placeholder="Số CMND" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="cccd"
                label="CCCD"
                rules={[{ required: true, message: "Nhập số CCCD!" }]}
              >
                <Input placeholder="Số CCCD" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="id_issue_date"
                label="Ngày cấp"
                rules={[{ required: true, message: "Chọn ngày cấp!" }]}
              >
                <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="id_issue_place"
                label="Nơi cấp"
                rules={[{ required: true, message: "Nhập nơi cấp!" }]}
              >
                <Input placeholder="Cục cảnh sát QLHC..." />
              </Form.Item>
            </Col>

            <Col span={24}>
              <Form.Item
                name="permanent_address"
                label="Địa chỉ thường trú"
                rules={[
                  { required: true, message: "Nhập địa chỉ thường trú!" },
                ]}
              >
                <Input.TextArea rows={2} />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="current_address" label="Nơi ở hiện tại">
                <Input.TextArea rows={2} />
              </Form.Item>
            </Col>

            <Col span={8}>
              <Form.Item name="tax_code" label="MST TNCN">
                <Input placeholder="Mã số thuế" />
              </Form.Item>
            </Col>
            <Col span={16}>
              <Form.Item name="tax_info" label="Thông tin đăng ký MST TNCN">
                <Input placeholder="Thông tin đăng ký..." />
              </Form.Item>
            </Col>

            <Col span={8}>
              <Form.Item
                name="phone"
                label="Số điện thoại"
                rules={[{ required: true, message: "Nhập SĐT!" }]}
              >
                <Input placeholder="0909xxxxxx" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="email"
                label="Email"
                rules={[{ required: true, message: "Nhập email!" }]}
              >
                <Input placeholder="example@gmail.com" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="source"
                label="Nguồn ứng tuyển"
                rules={[{ required: true, message: "Chọn nguồn!" }]}
              >
                <Select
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

            <Col span={8}>
              <Form.Item
                name="education"
                label="Trình độ văn hóa"
                rules={[{ required: true, message: "Chọn trình độ!" }]}
              >
                <Select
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
            <Col span={8}>
              <Form.Item name="professional_level" label="Trình độ chuyên môn">
                <Input placeholder="Lao động phổ thông..." />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="major" label="Chuyên ngành">
                <Input placeholder="Chuyên ngành..." />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="other_certificate" label="Bằng cấp khác">
                <Input.TextArea
                  rows={2}
                  placeholder="Hạng B2 - 14/01/2031..."
                />
              </Form.Item>
            </Col>

            <Divider orientation="left">Người thân liên hệ khẩn cấp</Divider>

            <Col span={8}>
              <Form.Item name="relative1_name" label="Họ tên người thân (1)">
                <Input placeholder="Họ tên..." />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="relative1_relation" label="Quan hệ (1)">
                <Select
                  options={RELATION_OPTIONS}
                  placeholder="Chọn quan hệ"
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="relative1_phone" label="SĐT khẩn cấp (1)">
                <Input placeholder="0909xxxxxx" />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="relative2_name" label="Họ tên người thân (2)">
                <Input placeholder="Họ tên..." />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="relative2_relation" label="Quan hệ (2)">
                <Select
                  options={RELATION_OPTIONS}
                  placeholder="Chọn quan hệ"
                  allowClear
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="relative2_phone" label="SĐT khẩn cấp (2)">
                <Input placeholder="0909xxxxxx" />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        {/* Phần B */}
        <Card
          title="💼 Phần B — Quá trình làm việc"
          style={{ marginBottom: 16 }}
          styles={{ header: { background: "#f0f5ff" } }}
        >
          <Row gutter={16}>
            <Col span={8}>
              <Form.Item
                name="branch"
                label="Nơi làm việc"
                rules={[{ required: true, message: "Chọn nơi làm việc!" }]}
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
                name="department"
                label="Bộ phận/Ngành hàng"
                rules={[{ required: true, message: "Chọn bộ phận!" }]}
              >
                <Select
                  placeholder="Chọn bộ phận"
                  options={filteredDepartments.map((d) => ({
                    value: d.id,
                    label: d.name,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="position"
                label="Chức vụ"
                rules={[{ required: true, message: "Chọn chức vụ!" }]}
              >
                <Select
                  placeholder="Chọn chức vụ"
                  options={filteredPositions.map((p) => ({
                    value: p.id,
                    label: p.name,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="sales_team" label="Đội bán hàng">
                <Input placeholder="Tên đội bán hàng..." />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item name="work_group" label="Nhóm công việc">
                <Select
                  placeholder="Chọn nhóm"
                  allowClear
                  options={workGroups.map((w) => ({
                    value: w.id,
                    label: w.name,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={8}>
              <Form.Item
                name="contract_type"
                label="Loại hợp đồng"
                rules={[{ required: true, message: "Chọn loại hợp đồng!" }]}
              >
                <Select
                  placeholder="Chọn loại HĐ"
                  options={contractTypes.map((c) => ({
                    value: c.id,
                    label: c.name,
                  }))}
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="resignation_letter" label="Đơn xin nghỉ việc">
                <Input.TextArea
                  rows={2}
                  placeholder="Nội dung đơn xin nghỉ việc..."
                />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="termination_review" label="Đánh giá ngừng việc">
                <Input.TextArea rows={2} placeholder="Đánh giá..." />
              </Form.Item>
            </Col>
          </Row>
        </Card>

        <Button type="primary" htmlType="submit" loading={loading} size="large">
          {isEdit ? "Cập nhật" : "Lưu nhân viên"}
        </Button>
      </Form>
    </div>
  );
}
