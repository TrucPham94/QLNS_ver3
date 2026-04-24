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
  Checkbox,
  Progress,
  Divider,
} from "antd";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/axiosConfig";
import dayjs from "dayjs";

const STATUS_COLORS = {
  pending: "default",
  manager_approved: "blue",
  hr_approved: "cyan",
  checklist: "purple",
  director_approved: "gold",
  decision_issued: "orange",
  completed: "green",
  rejected: "red",
};

export default function ResignationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resignation, setResignation] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedAction, setSelectedAction] = useState(null);
  const [form] = Form.useForm();

  const fetchResignation = async () => {
    const { data } = await api.get(`/resignations/${id}/`);
    setResignation(data);
  };

  useEffect(() => {
    fetchResignation();
  }, [id]);

  // Xác định các bước tiếp theo dựa vào loại hợp đồng
  const getNextActions = () => {
    if (!resignation) return [];
    const hasContract = resignation.has_labor_contract;

    const actions = {
      pending: [
        {
          status: "manager_approved",
          label: "✅ Quản lý trực tiếp duyệt",
          noteField: "manager_note",
        },
        {
          status: "rejected",
          label: "❌ Từ chối",
          noteField: "rejection_reason",
          required: true,
        },
      ],
      manager_approved: [
        {
          status: "hr_approved",
          label: "✅ TP Nhân sự duyệt",
          noteField: "hr_note",
        },
        {
          status: "rejected",
          label: "❌ Từ chối",
          noteField: "rejection_reason",
          required: true,
        },
      ],
      hr_approved: [
        { status: "checklist", label: "📋 Bắt đầu checklist", noteField: null },
      ],
      checklist: hasContract
        ? [
            {
              status: "director_approved",
              label: "✅ Giám đốc duyệt",
              noteField: "director_note",
            },
            {
              status: "rejected",
              label: "❌ Từ chối",
              noteField: "rejection_reason",
              required: true,
            },
          ]
        : [
            {
              status: "completed",
              label: "✅ Đóng hồ sơ",
              noteField: null,
              needDate: true,
            },
          ],
      director_approved: [
        {
          status: "decision_issued",
          label: "📄 Ra quyết định nghỉ việc",
          noteField: null,
        },
      ],
      decision_issued: [
        {
          status: "completed",
          label: "✅ Đóng hồ sơ",
          noteField: null,
          needDate: true,
        },
      ],
    };
    return actions[resignation.status] || [];
  };

  const handleActionClick = (action) => {
    setSelectedAction(action);
    form.resetFields();
    setModalOpen(true);
  };

  const handleUpdateStatus = async (values) => {
    try {
      const payload = {
        status: selectedAction.status,
        note_field: selectedAction.noteField,
        note_value: values.note || "",
        actual_last_date: values.actual_last_date?.format("YYYY-MM-DD") || null,
      };
      await api.post(`/resignations/${id}/update_status/`, payload);
      message.success("Cập nhật thành công!");
      setModalOpen(false);
      fetchResignation();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleChecklistChange = async (field, value) => {
    try {
      await api.patch(`/resignations/${id}/`, { [field]: value });
      fetchResignation();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  if (!resignation) return null;

  const nextActions = getNextActions();

  const checklistGroups = [
    {
      title: "💼 Bàn giao công việc",
      items: [
        {
          field: "cl_handover_work",
          label: "Bàn giao công việc",
          value: resignation.cl_handover_work,
        },
        {
          field: "cl_handover_documents",
          label: "Bàn giao tài liệu/hồ sơ",
          value: resignation.cl_handover_documents,
        },
        {
          field: "cl_handover_customers",
          label: "Bàn giao khách hàng",
          value: resignation.cl_handover_customers,
        },
      ],
    },
    {
      title: "🏢 Tài sản công ty",
      items: [
        {
          field: "cl_handover_assets",
          label: "Bàn giao tài sản",
          value: resignation.cl_handover_assets,
        },
        {
          field: "cl_return_id_card",
          label: "Thu hồi thẻ nhân viên",
          value: resignation.cl_return_id_card,
        },
        {
          field: "cl_return_uniform",
          label: "Thu hồi đồng phục",
          value: resignation.cl_return_uniform,
        },
        {
          field: "cl_return_key",
          label: "Thu hồi chìa khóa/thẻ từ",
          value: resignation.cl_return_key,
        },
      ],
    },
    {
      title: "💰 Tài chính",
      items: [
        {
          field: "cl_clear_debt",
          label: "Thanh toán công nợ",
          value: resignation.cl_clear_debt,
        },
        {
          field: "cl_final_salary",
          label: "Chốt lương & phụ cấp",
          value: resignation.cl_final_salary,
        },
        {
          field: "cl_return_advance",
          label: "Hoàn trả tạm ứng",
          value: resignation.cl_return_advance,
        },
        {
          field: "cl_severance_pay",
          label: "Thanh toán trợ cấp thôi việc",
          value: resignation.cl_severance_pay,
        },
      ],
    },
    {
      title: "📋 Hành chính",
      items: [
        {
          field: "cl_resignation_evaluation",
          label: "Đơn nghỉ việc/ Đánh giá ngưng việc",
          value: resignation.cl_resignation_evaluation,
        },
        {
          field: "cl_deactivate_account",
          label: "Xóa tài khoản hệ thống",
          value: resignation.cl_deactivate_account,
        },
        {
          field: "cl_return_email",
          label: "Thu hồi email công ty",
          value: resignation.cl_return_email,
        },
        {
          field: "cl_return_documents",
          label: "Hoàn trả hồ sơ gốc cho NV",
          value: resignation.cl_return_documents,
        },
        {
          field: "cl_issue_confirmation",
          label: "Quyết định chấm dứt HĐLĐ",
          value: resignation.cl_issue_confirmation,
        },
      ],
    },
  ];

  const canEditChecklist = [
    "checklist",
    "director_approved",
    "decision_issued",
  ].includes(resignation.status);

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
          <h2 style={{ margin: 0 }}>
            Đơn nghỉ việc — {resignation.employee_name}
          </h2>
          <div
            style={{
              marginTop: 8,
              display: "flex",
              gap: 8,
              alignItems: "center",
            }}
          >
            <Tag color="blue">{resignation.employee_code}</Tag>
            <Tag color={STATUS_COLORS[resignation.status]}>
              {resignation.status_display}
            </Tag>
            <Tag color={resignation.has_labor_contract ? "green" : "orange"}>
              {resignation.has_labor_contract ? "Có HĐLĐ" : "CTV/Thử việc"}
            </Tag>
          </div>
        </div>
        <Button onClick={() => navigate("/resignations")}>Quay lại</Button>
      </div>

      <Row gutter={16}>
        <Col span={16}>
          {/* Thông tin đơn */}
          <Card
            title="📋 Thông tin đơn nghỉ việc"
            style={{ marginBottom: 16 }}
            styles={{ header: { background: "#fff7e6" } }}
          >
            <Row gutter={[16, 16]}>
              <Col span={12}>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>Nhân viên</div>
                <div style={{ fontWeight: 600 }}>
                  {resignation.employee_name}
                </div>
              </Col>
              <Col span={12}>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>Chức vụ</div>
                <div style={{ fontWeight: 600 }}>
                  {resignation.employee_position}
                </div>
              </Col>
              <Col span={12}>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>Chi nhánh</div>
                <div style={{ fontWeight: 600 }}>
                  {resignation.employee_branch}
                </div>
              </Col>
              <Col span={12}>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                  Loại hợp đồng
                </div>
                <div style={{ fontWeight: 600 }}>
                  {resignation.employee_contract_type || "---"}
                </div>
              </Col>
              <Col span={12}>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                  Loại nghỉ việc
                </div>
                <div style={{ fontWeight: 600 }}>
                  {resignation.resignation_type_display}
                </div>
              </Col>
              <Col span={12}>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                  Ngày nộp đơn
                </div>
                <div style={{ fontWeight: 600 }}>
                  {resignation.submitted_date}
                </div>
              </Col>
              <Col span={12}>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                  Ngày nghỉ dự kiến
                </div>
                <div style={{ fontWeight: 600 }}>
                  {resignation.expected_last_date}
                </div>
              </Col>
              {resignation.actual_last_date && (
                <Col span={12}>
                  <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                    Ngày nghỉ thực tế
                  </div>
                  <div style={{ fontWeight: 600, color: "#52c41a" }}>
                    {resignation.actual_last_date}
                  </div>
                </Col>
              )}
              <Col span={24}>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                  Lý do nghỉ việc
                </div>
                <div style={{ fontWeight: 600 }}>{resignation.reason}</div>
              </Col>
            </Row>
          </Card>

          {/* Lịch sử duyệt */}
          {(resignation.manager_note ||
            resignation.hr_note ||
            resignation.director_note ||
            resignation.rejection_reason) && (
            <Card title="📝 Lịch sử duyệt" style={{ marginBottom: 16 }}>
              {resignation.manager_note && (
                <div style={{ marginBottom: 12 }}>
                  <Tag color="blue">Quản lý trực tiếp</Tag>
                  <p style={{ margin: "4px 0 0 0" }}>
                    {resignation.manager_note}
                  </p>
                </div>
              )}
              {resignation.hr_note && (
                <div style={{ marginBottom: 12 }}>
                  <Tag color="cyan">TP Nhân sự</Tag>
                  <p style={{ margin: "4px 0 0 0" }}>{resignation.hr_note}</p>
                </div>
              )}
              {resignation.director_note && (
                <div style={{ marginBottom: 12 }}>
                  <Tag color="gold">Giám đốc</Tag>
                  <p style={{ margin: "4px 0 0 0" }}>
                    {resignation.director_note}
                  </p>
                </div>
              )}
              {resignation.rejection_reason && (
                <div>
                  <Tag color="red">Lý do từ chối</Tag>
                  <p style={{ margin: "4px 0 0 0", color: "#ff4d4f" }}>
                    {resignation.rejection_reason}
                  </p>
                </div>
              )}
            </Card>
          )}

          {/* Checklist */}
          {[
            "checklist",
            "director_approved",
            "decision_issued",
            "completed",
          ].includes(resignation.status) && (
            <Card
              title={
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <span>✅ Checklist nghỉ việc</span>
                  <Progress
                    percent={resignation.checklist_progress}
                    size="small"
                    style={{ width: 200 }}
                    strokeColor={
                      resignation.checklist_progress === 100
                        ? "#52c41a"
                        : "#1677ff"
                    }
                  />
                </div>
              }
              styles={{ header: { background: "#f6ffed" } }}
            >
              {checklistGroups.map((group, gi) => (
                <div key={gi} style={{ marginBottom: 16 }}>
                  <div
                    style={{
                      fontWeight: 600,
                      color: "#1677ff",
                      marginBottom: 8,
                    }}
                  >
                    {group.title}
                  </div>
                  {group.items.map((item) => (
                    <div key={item.field} style={{ marginBottom: 8 }}>
                      <Checkbox
                        checked={item.value}
                        disabled={
                          !canEditChecklist ||
                          resignation.status === "completed"
                        }
                        onChange={(e) =>
                          handleChecklistChange(item.field, e.target.checked)
                        }
                      >
                        {item.label}
                      </Checkbox>
                    </div>
                  ))}
                  {gi < checklistGroups.length - 1 && (
                    <Divider style={{ margin: "8px 0" }} />
                  )}
                </div>
              ))}
            </Card>
          )}
        </Col>

        {/* Cột hành động */}
        <Col span={8}>
          {nextActions.length > 0 &&
            resignation.status !== "completed" &&
            resignation.status !== "rejected" && (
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
                      danger={action.status === "rejected"}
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

          {(resignation.status === "completed" ||
            resignation.status === "rejected") && (
            <Card>
              <p
                style={{
                  textAlign: "center",
                  color:
                    resignation.status === "completed" ? "#52c41a" : "#ff4d4f",
                }}
              >
                {resignation.status === "completed"
                  ? "✅ Hồ sơ đã đóng"
                  : "❌ Đơn đã bị từ chối"}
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
          {selectedAction?.needDate && (
            <Form.Item
              name="actual_last_date"
              label="Ngày nghỉ thực tế"
              rules={[{ required: true, message: "Chọn ngày nghỉ thực tế!" }]}
            >
              <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
            </Form.Item>
          )}
          {selectedAction?.noteField && (
            <Form.Item
              name="note"
              label="Ghi chú"
              rules={
                selectedAction.required
                  ? [{ required: true, message: "Nhập ghi chú!" }]
                  : []
              }
            >
              <Input.TextArea rows={3} placeholder="Nhập ghi chú..." />
            </Form.Item>
          )}
          {!selectedAction?.noteField && !selectedAction?.needDate && (
            <p>Xác nhận cập nhật trạng thái?</p>
          )}
        </Form>
      </Modal>
    </div>
  );
}
