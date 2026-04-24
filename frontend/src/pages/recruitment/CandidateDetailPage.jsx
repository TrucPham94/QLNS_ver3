import { useEffect, useState } from "react";
import {
  Card,
  Row,
  Col,
  Tag,
  Button,
  Modal,
  Form,
  Input,
  DatePicker,
  message,
  Space,
  Popconfirm,
} from "antd";
import {
  UserOutlined,
  PhoneOutlined,
  MailOutlined,
  EnvironmentOutlined,
  CalendarOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/axiosConfig";

const STATUS_COLORS = {
  new: "default",
  valid: "blue",
  invalid: "red",
  contacted: "cyan",
  rejected_contact: "orange",
  scheduled: "purple",
  interviewed: "green",
  failed: "red",
  offered: "gold",
  accepted: "green",
  declined: "volcano",
  onboarded: "lime",
};

const NEXT_ACTIONS = {
  new: [
    { status: "valid", label: "✅ Hồ sơ hợp lệ" },
    { status: "invalid", label: "❌ Hồ sơ không hợp lệ" },
  ],
  valid: [
    { status: "contacted", label: "📞 Đã liên hệ - đồng ý PV" },
    { status: "rejected_contact", label: "📵 Từ chối phỏng vấn" },
  ],
  contacted: [{ status: "scheduled", label: "📅 Tạo lịch phỏng vấn" }],
  scheduled: [
    { status: "interviewed", label: "🎉 Phỏng vấn đạt" },
    { status: "failed", label: "❌ Phỏng vấn không đạt" },
    { status: "absent", label: "🚫 Vắng mặt" },
  ],
  interviewed: [{ status: "offered", label: "📨 Liên hệ offer" }],
  offered: [
    { status: "accepted", label: "✅ Đồng ý nhận việc" },
    { status: "declined", label: "❌ Từ chối nhận việc" },
  ],
  accepted: [{ status: "onboarded", label: "🏢 Xác nhận nhận việc" }],
};

export default function CandidateDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [candidate, setCandidate] = useState(null);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);
  const [form] = Form.useForm();

  const fetchCandidate = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/recruitment/candidates/${id}/`);
      setCandidate(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCandidate();
  }, [id]);

  const handleActionClick = (action) => {
    setSelectedAction(action);
    form.resetFields();
    setModalOpen(true);
  };

  const handleUpdateStatus = async (values) => {
    try {
      if (selectedAction.status === "scheduled") {
        await api.post("/recruitment/interviews/", {
          candidate: id,
          interview_date: values.interview_date.toISOString(),
          interviewer: values.interviewer,
          location: values.location || "",
        });
      }
      const payload = { status: selectedAction.status };
      if (values.note) payload.note = values.note;
      if (values.interview_date)
        payload.interview_date = values.interview_date.toISOString();
      if (values.expected_start_date)
        payload.expected_start_date =
          values.expected_start_date.format("YYYY-MM-DD");
      if (values.result_note)
        payload.interview_result_note = values.result_note;

      await api.patch(`/recruitment/candidates/${id}/`, payload);
      message.success("Cập nhật thành công!");
      setModalOpen(false);
      fetchCandidate();
    } catch (err) {
      console.log("LỖI CHI TIẾT:", err.response?.data);
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleDelete = async () => {
    try {
      await api.delete(`/recruitment/candidates/${id}/`);
      message.success("Đã xóa ứng viên!");
      navigate("/candidates");
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  if (!candidate) return null;

  const nextActions = NEXT_ACTIONS[candidate.status] || [];

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 24,
        }}
      >
        <div>
          <h2 style={{ margin: 0, fontSize: 24 }}>{candidate.full_name}</h2>
          <div
            style={{
              marginTop: 8,
              display: "flex",
              gap: 8,
              alignItems: "center",
            }}
          >
            <Tag
              color={STATUS_COLORS[candidate.status]}
              style={{ fontSize: 13, padding: "2px 10px" }}
            >
              {candidate.status_display}
            </Tag>
            <span style={{ color: "#8c8c8c", fontSize: 13 }}>
              Ngày tạo:{" "}
              {new Date(candidate.created_at).toLocaleDateString("vi-VN", {
                weekday: "long",
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
              })}
            </span>
          </div>
        </div>
        <Space>
          <Button onClick={() => navigate(`/candidates/${id}/edit`)}>
            ✏️ Sửa
          </Button>
          <Popconfirm
            title="Xác nhận xóa ứng viên này?"
            description="Hành động này không thể hoàn tác!"
            onConfirm={handleDelete}
            okText="Xóa"
            cancelText="Hủy"
            okButtonProps={{ danger: true }}
          >
            <Button danger>🗑️ Xóa</Button>
          </Popconfirm>
          <Button onClick={() => navigate("/candidates")}>Quay lại</Button>
        </Space>
      </div>

      <Row gutter={16}>
        <Col span={16}>
          {/* Thông tin ứng tuyển */}
          <Card
            title={<span>📋 Thông tin ứng tuyển</span>}
            style={{ marginBottom: 16 }}
            styles={{ header: { background: "#f0f5ff" } }}
          >
            <Row gutter={16}>
              <Col span={12}>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                    Nơi ứng tuyển
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>
                    {candidate.branch_name}
                  </div>
                </div>
              </Col>
              <Col span={12}>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                    Vị trí ứng tuyển
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>
                    {candidate.position_name}
                  </div>
                </div>
              </Col>
              <Col span={12}>
                <div>
                  <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                    Nguồn ứng tuyển
                  </div>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>
                    {candidate.source_display}
                  </div>
                </div>
              </Col>
            </Row>
          </Card>

          {/* Thông tin cá nhân */}
          <Card
            title={<span>👤 Thông tin cá nhân</span>}
            style={{ marginBottom: 16 }}
            styles={{ header: { background: "#f6ffed" } }}
          >
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <UserOutlined style={{ color: "#1677ff" }} />
                  <div>
                    <div style={{ color: "#8c8c8c", fontSize: 12 }}>Họ tên</div>
                    <div style={{ fontWeight: 600 }}>{candidate.full_name}</div>
                  </div>
                </div>
              </Col>
              <Col span={12}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <UserOutlined style={{ color: "#1677ff" }} />
                  <div>
                    <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                      Giới tính
                    </div>
                    <div style={{ fontWeight: 600 }}>
                      {candidate.gender_display}
                    </div>
                  </div>
                </div>
              </Col>
              <Col span={12}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <CalendarOutlined style={{ color: "#52c41a" }} />
                  <div>
                    <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                      Ngày sinh
                    </div>
                    <div style={{ fontWeight: 600 }}>
                      {candidate.birth_date
                        ? new Date(candidate.birth_date).toLocaleDateString(
                            "vi-VN",
                            {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            },
                          )
                        : "---"}
                    </div>
                  </div>
                </div>
              </Col>
              <Col span={12}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <PhoneOutlined style={{ color: "#52c41a" }} />
                  <div>
                    <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                      Số điện thoại
                    </div>
                    <div style={{ fontWeight: 600 }}>{candidate.phone}</div>
                  </div>
                </div>
              </Col>
              <Col span={12}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <MailOutlined style={{ color: "#fa8c16" }} />
                  <div>
                    <div style={{ color: "#8c8c8c", fontSize: 12 }}>Email</div>
                    <div style={{ fontWeight: 600 }}>
                      {candidate.email || "---"}
                    </div>
                  </div>
                </div>
              </Col>
              <Col span={12}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <TeamOutlined style={{ color: "#722ed1" }} />
                  <div>
                    <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                      Trình độ
                    </div>
                    <div style={{ fontWeight: 600 }}>
                      {candidate.education_display}
                    </div>
                  </div>
                </div>
              </Col>
              <Col span={24}>
                <div
                  style={{ display: "flex", alignItems: "flex-start", gap: 8 }}
                >
                  <EnvironmentOutlined
                    style={{ color: "#f5222d", marginTop: 3 }}
                  />
                  <div>
                    <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                      Nơi ở hiện tại
                    </div>
                    <div style={{ fontWeight: 600 }}>
                      {candidate.current_address}
                    </div>
                  </div>
                </div>
              </Col>
            </Row>
          </Card>

          {/* Ghi chú */}
          {candidate.note && (
            <Card title="📝 Ghi chú">
              <p style={{ margin: 0 }}>{candidate.note}</p>
            </Card>
          )}
        </Col>

        {/* Cột hành động */}
        <Col span={8}>
          {nextActions.length > 0 && (
            <Card
              title="⚡ Cập nhật trạng thái"
              styles={{ header: { background: "#fff7e6" } }}
            >
              <div
                style={{ display: "flex", flexDirection: "column", gap: 10 }}
              >
                {nextActions.map((action) => (
                  <Button
                    key={action.status}
                    block
                    size="large"
                    onClick={() => handleActionClick(action)}
                    style={{
                      textAlign: "left",
                      height: "auto",
                      padding: "10px 16px",
                    }}
                  >
                    {action.label}
                  </Button>
                ))}
              </div>
            </Card>
          )}
          {nextActions.length === 0 && (
            <Card>
              <p style={{ textAlign: "center", color: "#8c8c8c" }}>
                ✅ Hồ sơ đã hoàn tất xử lý
              </p>
            </Card>
          )}
        </Col>
      </Row>

      {/* Modal cập nhật trạng thái */}
      <Modal
        title={selectedAction?.label}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        okText="Xác nhận"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleUpdateStatus}>
          {selectedAction?.status === "scheduled" && (
            <>
              <Form.Item
                name="interview_date"
                label="Ngày giờ phỏng vấn"
                rules={[
                  { required: true, message: "Chọn ngày giờ phỏng vấn!" },
                ]}
              >
                <DatePicker
                  showTime
                  style={{ width: "100%" }}
                  format="DD/MM/YYYY HH:mm"
                />
              </Form.Item>
              <Form.Item
                name="interviewer"
                label="Người phụ trách phỏng vấn"
                rules={[
                  { required: true, message: "Nhập tên người phụ trách!" },
                ]}
              >
                <Input placeholder="VD: Nguyễn Văn A" />
              </Form.Item>
              <Form.Item name="location" label="Địa điểm">
                <Input placeholder="VD: Phòng họp tầng 2" />
              </Form.Item>
            </>
          )}
          {(selectedAction?.status === "interviewed" ||
            selectedAction?.status === "failed") && (
            <Form.Item
              name="result_note"
              label="Kết quả / Lý do"
              rules={[{ required: true, message: "Nhập kết quả!" }]}
            >
              <Input.TextArea
                rows={3}
                placeholder="Nhập kết quả phỏng vấn..."
              />
            </Form.Item>
          )}
          {selectedAction?.status === "accepted" && (
            <Form.Item
              name="expected_start_date"
              label="Ngày bắt đầu dự kiến"
              rules={[{ required: true, message: "Chọn ngày bắt đầu!" }]}
            >
              <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
            </Form.Item>
          )}
          {!["scheduled", "interviewed", "failed", "accepted"].includes(
            selectedAction?.status,
          ) && (
            <Form.Item name="note" label="Ghi chú">
              <Input.TextArea rows={3} placeholder="Ghi chú thêm nếu có..." />
            </Form.Item>
          )}
        </Form>
      </Modal>
    </div>
  );
}
