import { useEffect, useState } from "react";
import {
  Card,
  Row,
  Col,
  Tag,
  Button,
  Tabs,
  Descriptions,
  Timeline,
  Badge,
  Modal,
  Form,
  Select,
  Input,
  DatePicker,
  Upload,
  message,
  Tooltip,
  Popconfirm,
  Table,
} from "antd";
import {
  UploadOutlined,
  DownloadOutlined,
  DeleteOutlined,
  FileOutlined,
  FilePdfOutlined,
  FileImageOutlined,
  FileWordOutlined,
  PlusOutlined,
} from "@ant-design/icons";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../api/axiosConfig";
import dayjs from "dayjs";

const STATUS_COLORS = {
  active: "green",
  resigned: "red",
  terminated: "volcano",
};

export default function EmployeeDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [employee, setEmployee] = useState(null);
  const [contractHistories, setContractHistories] = useState([]);
  const [transferHistories, setTransferHistories] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [docModalOpen, setDocModalOpen] = useState(false);
  const [docUploading, setDocUploading] = useState(false);
  const [docForm] = Form.useForm();
  const [achievements, setAchievements] = useState([]);
  const [achModalOpen, setAchModalOpen] = useState(false);
  const [achForm] = Form.useForm();
  const [disciplines, setDisciplines] = useState([]);
  const [disModalOpen, setDisModalOpen] = useState(false);
  const [disForm] = Form.useForm();

  const fetchEmployee = async () => {
    const { data } = await api.get(`/employees/${id}/`);
    setEmployee(data);
  };

  const fetchContractHistories = async () => {
    const { data } = await api.get(`/contract-histories/?employee=${id}`);
    setContractHistories(data);
  };

  const fetchTransferHistories = async () => {
    const { data } = await api.get(`/transfer-histories/?employee=${id}`);
    setTransferHistories(data);
  };

  const fetchDocuments = async () => {
    const { data } = await api.get(`/employee-documents/?employee=${id}`);
    setDocuments(data);
  };

  const fetchAchievements = async () => {
    const { data } = await api.get(`/achievements/?employee=${id}`);
    setAchievements(data);
  };

  const handleAddAchievement = async (values) => {
    try {
      await api.post("/achievements/", {
        employee: id,
        achievement_type: values.achievement_type,
        title: values.title,
        date: values.date?.format("YYYY-MM-DD"),
        description: values.description || "",
        issued_by: values.issued_by || "",
      });
      message.success("Đã thêm thành tích!");
      setAchModalOpen(false);
      achForm.resetFields();
      fetchAchievements();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleDeleteAchievement = async (achId) => {
    try {
      await api.delete(`/achievements/${achId}/`);
      message.success("Đã xóa!");
      fetchAchievements();
    } catch {
      message.error("Xóa thất bại!");
    }
  };

  const fetchDisciplines = async () => {
    const { data } = await api.get(`/disciplines/?employee=${id}`);
    setDisciplines(data);
  };

  const handleAddDiscipline = async (values) => {
    try {
      await api.post("/disciplines/", {
        employee: id,
        violation_type: values.violation_type,
        title: values.title,
        date: values.date?.format("YYYY-MM-DD"),
        description: values.description || "",
        penalty: values.penalty,
        issued_by: values.issued_by || "",
        note: values.note || "",
      });
      message.success("Đã ghi nhận vi phạm!");
      setDisModalOpen(false);
      disForm.resetFields();
      fetchDisciplines();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleDeleteDiscipline = async (disId) => {
    try {
      await api.delete(`/disciplines/${disId}/`);
      message.success("Đã xóa!");
      fetchDisciplines();
    } catch {
      message.error("Xóa thất bại!");
    }
  };

  const handlePrint = () => {
    const win = window.open("", "_blank");

    const section = (title, color, content) => `
      <div class="section">
        <div class="section-title" style="background:${color}">${title}</div>
        ${content}
      </div>`;

    const row = (label, value) => `
      <div class="row">
        <div class="label"><strong>${label}</strong></div>
        <div class="value">${value || "---"}</div>
      </div>`;

    const fmt = (d) => d ? dayjs(d).format("DD/MM/YYYY") : "---";

    const contractRows = contractHistories.length
      ? contractHistories.map((h) => `
          <div class="timeline-item">
            <div class="tl-dot" style="background:${h.result === "renewed" ? "#52c41a" : "#ff4d4f"}"></div>
            <div class="tl-content">
              <strong>${h.old_contract_type_name} → ${h.result === "renewed" ? h.new_contract_type_name : "Nghỉ việc"}</strong>
              <div class="tl-meta">${h.result_display} • ${dayjs(h.created_at).format("DD/MM/YYYY")}</div>
              ${h.note ? `<div class="tl-note">${h.note}</div>` : ""}
            </div>
          </div>`).join("")
      : "<p class='empty'>Chưa có lịch sử</p>";

    const transferRows = transferHistories.length
      ? transferHistories.map((t) => `
          <div class="timeline-item">
            <div class="tl-dot" style="background:#1677ff"></div>
            <div class="tl-content">
              <strong>${t.old_position_name || "---"} → ${t.new_position_name || "---"}</strong>
              <div class="tl-meta">${t.old_branch_name} / ${t.old_department_name} → ${t.new_branch_name} / ${t.new_department_name}</div>
              <div class="tl-meta">Hiệu lực: ${fmt(t.effective_date)}${t.decision_number ? " • Số QĐ: " + t.decision_number : ""}</div>
              ${t.reason ? `<div class="tl-note">${t.reason}</div>` : ""}
            </div>
          </div>`).join("")
      : "<p class='empty'>Chưa có lịch sử điều chuyển</p>";

    const disciplineRows = disciplines.length
      ? disciplines.map((d) => `
          <div class="timeline-item">
            <div class="tl-dot" style="background:#ff4d4f"></div>
            <div class="tl-content">
              <span class="badge" style="background:#fff1f0;color:#cf1322;border-color:#ffa39e">${d.violation_type_display}</span>
              <strong style="margin-left:8px">${d.title}</strong>
              <div class="tl-meta">${fmt(d.date)}${d.issued_by ? " • " + d.issued_by : ""}</div>
              <div class="tl-meta" style="margin-top:3px">Xử lý: <strong>${d.penalty_display}</strong></div>
              ${d.description ? `<div class="tl-note">${d.description}</div>` : ""}
            </div>
          </div>`).join("")
      : "<p class='empty'>Không có vi phạm / kỷ luật</p>";

    const achievementRows = achievements.length
      ? achievements.map((a) => `
          <div class="timeline-item">
            <div class="tl-dot" style="background:#fa8c16"></div>
            <div class="tl-content">
              <span class="badge">${a.achievement_type_display}</span>
              <strong style="margin-left:8px">${a.title}</strong>
              <div class="tl-meta">${fmt(a.date)}${a.issued_by ? " • " + a.issued_by : ""}</div>
              ${a.description ? `<div class="tl-note">${a.description}</div>` : ""}
            </div>
          </div>`).join("")
      : "<p class='empty'>Chưa có thành tích</p>";

    win.document.write(`
      <!DOCTYPE html>
      <html lang="vi">
      <head>
        <meta charset="UTF-8"/>
        <title>Hồ sơ nhân viên — ${employee.full_name}</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { font-family: Arial, sans-serif; font-size: 13px; color: #222; padding: 24px; }
          h1 { font-size: 20px; margin-bottom: 4px; }
          .header { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 2px solid #1677ff; }
          .avatar { width: 56px; height: 56px; border-radius: 50%; background: #1677ff; color: white; font-size: 22px; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
          .tag { display: inline-block; padding: 1px 8px; border-radius: 4px; font-size: 12px; font-weight: 600; margin-right: 6px; }
          .tag-blue { background: #e6f4ff; color: #0958d9; border: 1px solid #91caff; }
          .tag-green { background: #f6ffed; color: #389e0d; border: 1px solid #b7eb8f; }
          .meta { font-size: 12px; color: #888; margin-top: 4px; }
          .section { margin-bottom: 20px; break-inside: avoid; }
          .section-title { font-weight: 700; font-size: 13px; padding: 6px 10px; border-radius: 4px 4px 0 0; color: #333; border-left: 4px solid #1677ff; margin-bottom: 8px; }
          .row { display: flex; border-bottom: 1px solid #f0f0f0; padding: 5px 0; }
          .label { width: 180px; flex-shrink: 0; color: #888; font-size: 12px; }
          .value { flex: 1; font-weight: 500; }
          .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 0 24px; }
          .timeline-item { display: flex; gap: 10px; margin-bottom: 12px; }
          .tl-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; margin-top: 4px; }
          .tl-content { flex: 1; }
          .tl-meta { font-size: 12px; color: #888; margin-top: 2px; }
          .tl-note { font-size: 12px; color: #555; margin-top: 4px; background: #f5f5f5; padding: 4px 8px; border-radius: 4px; }
          .badge { display: inline-block; padding: 1px 8px; border-radius: 4px; font-size: 11px; background: #fff7e6; color: #d46b08; border: 1px solid #ffd591; }
          .empty { color: #aaa; font-style: italic; font-size: 12px; }
          .print-time { font-size: 11px; color: #aaa; margin-top: 32px; border-top: 1px solid #f0f0f0; padding-top: 8px; }
          @media print {
            body { padding: 16px; }
            @page { margin: 1cm; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="avatar">${employee.full_name?.charAt(0)}</div>
          <div>
            <h1>${employee.full_name}</h1>
            <div style="margin-top:6px">
              <span class="tag tag-blue">${employee.employee_code}</span>
              <span class="tag tag-green">${employee.status_display}</span>
            </div>
            <div class="meta">${employee.position_name || ""} • ${employee.department_name || ""} • ${employee.branch_name || ""}</div>
          </div>
        </div>

        ${section("A. THÔNG TIN CÔNG VIỆC", "#f0f5ff", `
          <div class="cols">
            ${row("Ngày bắt đầu", fmt(employee.start_date))}
            ${row("Loại hợp đồng", employee.contract_type_name)}
            ${row("Chức vụ", employee.position_name)}
            ${row("Bộ phận", employee.department_name)}
            ${row("Chi nhánh", employee.branch_name)}
            ${row("Nhóm công việc", employee.work_group_name)}
            ${row("Đội bán hàng", employee.sales_team)}
            ${row("Số phiếu tuyển dụng", employee.request_number)}
            ${row("Số quyết định", employee.decision_number)}
            ${row("Nguồn ứng tuyển", employee.source_display)}
          </div>
        `)}

        ${section("B. THÔNG TIN CÁ NHÂN", "#f6ffed", `
          <div class="cols">
            ${row("Họ tên", employee.full_name)}
            ${row("Giới tính", employee.gender_display)}
            ${row("Ngày sinh", fmt(employee.birth_date))}
            ${row("Quê quán", employee.hometown)}
            ${row("Dân tộc", employee.ethnicity)}
            ${row("Quốc tịch", employee.nationality)}
            ${row("Tình trạng HN", employee.marital_status_display)}
            ${row("Trình độ", employee.education_display)}
            ${row("Chuyên môn", employee.professional_level)}
            ${row("Chuyên ngành", employee.major)}
          </div>
        `)}

        ${section("C. CMND / CCCD & ĐỊA CHỈ", "#fff7e6", `
          <div class="cols">
            ${row("CMND", employee.id_card)}
            ${row("CCCD", employee.cccd)}
            ${row("Ngày cấp", fmt(employee.id_issue_date))}
            ${row("Nơi cấp", employee.id_issue_place)}
            ${row("MST TNCN", employee.tax_code)}
            ${row("Số điện thoại", employee.phone)}
            ${row("Email", employee.email)}
          </div>
          ${row("Địa chỉ thường trú", employee.permanent_address)}
          ${row("Nơi ở hiện tại", employee.current_address)}
        `)}

        ${(employee.relative1_name || employee.relative2_name) ? section("D. NGƯỜI THÂN KHẨN CẤP", "#fff0f6", `
          ${employee.relative1_name ? `
            <div style="margin-bottom:8px">
              <strong>${employee.relative1_name}</strong>
              <span style="color:#888;margin-left:8px;font-size:12px">${employee.relative1_relation_display || ""}</span>
              <span style="margin-left:12px">${employee.relative1_phone || ""}</span>
            </div>` : ""}
          ${employee.relative2_name ? `
            <div>
              <strong>${employee.relative2_name}</strong>
              <span style="color:#888;margin-left:8px;font-size:12px">${employee.relative2_relation_display || ""}</span>
              <span style="margin-left:12px">${employee.relative2_phone || ""}</span>
            </div>` : ""}
        `) : ""}

        ${section("E. LỊCH SỬ HỢP ĐỒNG", "#f9f0ff", contractRows)}
        ${section("F. LỊCH SỬ ĐIỀU CHUYỂN", "#f0f5ff", transferRows)}
        ${section("G. THÀNH TÍCH", "#fffbe6", achievementRows)}
        ${section("H. KỶ LUẬT / VI PHẠM", "#fff1f0", disciplineRows)}

        <div class="print-time">In lúc: ${dayjs().format("HH:mm DD/MM/YYYY")}</div>

        <script>window.onload = () => { window.print(); }</script>
      </body>
      </html>
    `);
    win.document.close();
  };

  const handleUploadDocument = async (values) => {
    const file = values.file?.fileList?.[0]?.originFileObj;
    if (!file) {
      message.error("Chọn file cần upload!");
      return;
    }
    setDocUploading(true);
    try {
      const formData = new FormData();
      formData.append("employee", id);
      formData.append("doc_type", values.doc_type);
      formData.append("name", values.name);
      formData.append("file", file);
      if (values.note) formData.append("note", values.note);

      const token = localStorage.getItem("access_token");
      await fetch("http://localhost:8000/api/employee-documents/", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      }).then((r) => {
        if (!r.ok) throw new Error("Upload thất bại");
        return r.json();
      });

      message.success("Upload thành công!");
      setDocModalOpen(false);
      docForm.resetFields();
      fetchDocuments();
    } catch {
      message.error("Upload thất bại!");
    } finally {
      setDocUploading(false);
    }
  };

  const handleDeleteDocument = async (docId) => {
    try {
      await api.delete(`/employee-documents/${docId}/`);
      message.success("Đã xóa tài liệu!");
      fetchDocuments();
    } catch {
      message.error("Xóa thất bại!");
    }
  };

  useEffect(() => {
    fetchEmployee();
    fetchContractHistories();
    fetchTransferHistories();
    fetchDocuments();
    fetchAchievements();
    fetchDisciplines();
  }, [id]);

  if (!employee) return null;

  const InfoItem = ({ label, value }) => (
    <div style={{ marginBottom: 16 }}>
      <div style={{ color: "#8c8c8c", fontSize: 12, marginBottom: 2 }}>
        {label}
      </div>
      <div style={{ fontWeight: 600, fontSize: 14 }}>{value || "---"}</div>
    </div>
  );

  const VIOLATION_TYPE_OPTIONS = [
    { value: "late", label: "🕐 Đi trễ / Về sớm" },
    { value: "absence", label: "🚫 Vắng mặt không phép" },
    { value: "behavior", label: "😤 Thái độ / Hành vi" },
    { value: "quality", label: "📉 Chất lượng công việc" },
    { value: "policy", label: "📋 Vi phạm nội quy" },
    { value: "other", label: "📌 Khác" },
  ];

  const PENALTY_OPTIONS = [
    { value: "warning_verbal", label: "💬 Nhắc nhở miệng" },
    { value: "warning_written", label: "📝 Cảnh cáo bằng văn bản" },
    { value: "salary_deduction", label: "💸 Phạt trừ lương" },
    { value: "suspension", label: "⛔ Đình chỉ công tác" },
    { value: "termination", label: "❌ Buộc thôi việc" },
  ];

  const PENALTY_COLORS = {
    warning_verbal: "default",
    warning_written: "orange",
    salary_deduction: "volcano",
    suspension: "red",
    termination: "magenta",
  };

  const DOC_TYPE_OPTIONS = [
    { value: "cccd", label: "CMND/CCCD" },
    { value: "contract", label: "Hợp đồng lao động" },
    { value: "degree", label: "Bằng cấp/Chứng chỉ" },
    { value: "household", label: "Sổ hộ khẩu" },
    { value: "photo", label: "Ảnh thẻ" },
    { value: "health", label: "Giấy khám sức khỏe" },
    { value: "other", label: "Khác" },
  ];

  const DOC_TYPE_COLORS = {
    cccd: "blue",
    contract: "green",
    degree: "purple",
    household: "orange",
    photo: "cyan",
    health: "red",
    other: "default",
  };

  const getFileIcon = (fileName) => {
    if (!fileName) return <FileOutlined />;
    const ext = fileName.split(".").pop().toLowerCase();
    if (["jpg", "jpeg", "png", "gif", "webp"].includes(ext))
      return <FileImageOutlined style={{ color: "#52c41a" }} />;
    if (ext === "pdf") return <FilePdfOutlined style={{ color: "#ff4d4f" }} />;
    if (["doc", "docx"].includes(ext))
      return <FileWordOutlined style={{ color: "#1677ff" }} />;
    return <FileOutlined style={{ color: "#8c8c8c" }} />;
  };

  const tabItems = [
    {
      key: "personal",
      label: "👤 Thông tin cá nhân",
      children: (
        <div>
          <Row gutter={[24, 0]}>
            <Col span={24} style={{ marginBottom: 16 }}>
              <div
                style={{
                  fontWeight: 600,
                  color: "#1677ff",
                  fontSize: 13,
                  borderBottom: "1px solid #f0f0f0",
                  paddingBottom: 8,
                }}
              >
                Thông tin cơ bản
              </div>
            </Col>
            <Col span={8}>
              <InfoItem label="Họ tên" value={employee.full_name} />
            </Col>
            <Col span={8}>
              <InfoItem label="Giới tính" value={employee.gender_display} />
            </Col>
            <Col span={8}>
              <InfoItem
                label="Ngày sinh"
                value={
                  employee.birth_date
                    ? dayjs(employee.birth_date).format("DD/MM/YYYY")
                    : null
                }
              />
            </Col>
            <Col span={8}>
              <InfoItem label="Quê quán" value={employee.hometown} />
            </Col>
            <Col span={8}>
              <InfoItem label="Dân tộc" value={employee.ethnicity} />
            </Col>
            <Col span={8}>
              <InfoItem label="Quốc tịch" value={employee.nationality} />
            </Col>
            <Col span={8}>
              <InfoItem
                label="Tình trạng hôn nhân"
                value={employee.marital_status_display}
              />
            </Col>

            <Col span={24} style={{ marginBottom: 16, marginTop: 8 }}>
              <div
                style={{
                  fontWeight: 600,
                  color: "#1677ff",
                  fontSize: 13,
                  borderBottom: "1px solid #f0f0f0",
                  paddingBottom: 8,
                }}
              >
                CMND / CCCD
              </div>
            </Col>
            <Col span={8}>
              <InfoItem label="CMND" value={employee.id_card} />
            </Col>
            <Col span={8}>
              <InfoItem label="CCCD" value={employee.cccd} />
            </Col>
            <Col span={8}>
              <InfoItem
                label="Ngày cấp"
                value={
                  employee.id_issue_date
                    ? dayjs(employee.id_issue_date).format("DD/MM/YYYY")
                    : null
                }
              />
            </Col>
            <Col span={24}>
              <InfoItem label="Nơi cấp" value={employee.id_issue_place} />
            </Col>
            <Col span={24}>
              <InfoItem
                label="Địa chỉ thường trú"
                value={employee.permanent_address}
              />
            </Col>
            <Col span={24}>
              <InfoItem
                label="Nơi ở hiện tại"
                value={employee.current_address}
              />
            </Col>

            <Col span={24} style={{ marginBottom: 16, marginTop: 8 }}>
              <div
                style={{
                  fontWeight: 600,
                  color: "#1677ff",
                  fontSize: 13,
                  borderBottom: "1px solid #f0f0f0",
                  paddingBottom: 8,
                }}
              >
                Liên hệ & Học vấn
              </div>
            </Col>
            <Col span={8}>
              <InfoItem label="Số điện thoại" value={employee.phone} />
            </Col>
            <Col span={8}>
              <InfoItem label="Email" value={employee.email} />
            </Col>
            <Col span={8}>
              <InfoItem label="MST TNCN" value={employee.tax_code} />
            </Col>
            <Col span={8}>
              <InfoItem
                label="Trình độ văn hóa"
                value={employee.education_display}
              />
            </Col>
            <Col span={8}>
              <InfoItem
                label="Trình độ chuyên môn"
                value={employee.professional_level}
              />
            </Col>
            <Col span={8}>
              <InfoItem label="Chuyên ngành" value={employee.major} />
            </Col>
            {employee.other_certificate && (
              <Col span={24}>
                <InfoItem
                  label="Bằng cấp khác"
                  value={employee.other_certificate}
                />
              </Col>
            )}

            {(employee.relative1_name || employee.relative2_name) && (
              <>
                <Col span={24} style={{ marginBottom: 16, marginTop: 8 }}>
                  <div
                    style={{
                      fontWeight: 600,
                      color: "#1677ff",
                      fontSize: 13,
                      borderBottom: "1px solid #f0f0f0",
                      paddingBottom: 8,
                    }}
                  >
                    Người thân khẩn cấp
                  </div>
                </Col>
                {employee.relative1_name && (
                  <>
                    <Col span={8}>
                      <InfoItem
                        label="Họ tên (1)"
                        value={employee.relative1_name}
                      />
                    </Col>
                    <Col span={8}>
                      <InfoItem
                        label="Quan hệ (1)"
                        value={employee.relative1_relation_display}
                      />
                    </Col>
                    <Col span={8}>
                      <InfoItem
                        label="SĐT (1)"
                        value={employee.relative1_phone}
                      />
                    </Col>
                  </>
                )}
                {employee.relative2_name && (
                  <>
                    <Col span={8}>
                      <InfoItem
                        label="Họ tên (2)"
                        value={employee.relative2_name}
                      />
                    </Col>
                    <Col span={8}>
                      <InfoItem
                        label="Quan hệ (2)"
                        value={employee.relative2_relation_display}
                      />
                    </Col>
                    <Col span={8}>
                      <InfoItem
                        label="SĐT (2)"
                        value={employee.relative2_phone}
                      />
                    </Col>
                  </>
                )}
              </>
            )}
          </Row>
        </div>
      ),
    },
    {
      key: "work",
      label: "💼 Quá trình làm việc",
      children: (
        <Row gutter={[24, 0]}>
          <Col span={24} style={{ marginBottom: 16 }}>
            <div
              style={{
                fontWeight: 600,
                color: "#1677ff",
                fontSize: 13,
                borderBottom: "1px solid #f0f0f0",
                paddingBottom: 8,
              }}
            >
              Thông tin tuyển dụng
            </div>
          </Col>
          <Col span={8}>
            <InfoItem
              label="Số phiếu đề nghị tuyển dụng"
              value={employee.request_number}
            />
          </Col>
          <Col span={8}>
            <InfoItem
              label="Số thông báo quyết định"
              value={employee.decision_number}
            />
          </Col>
          <Col span={8}>
            <InfoItem label="Nguồn ứng tuyển" value={employee.source_display} />
          </Col>
          <Col span={8}>
            <InfoItem
              label="Ngày bắt đầu"
              value={
                employee.start_date
                  ? dayjs(employee.start_date).format("DD/MM/YYYY")
                  : null
              }
            />
          </Col>

          <Col span={24} style={{ marginBottom: 16, marginTop: 8 }}>
            <div
              style={{
                fontWeight: 600,
                color: "#1677ff",
                fontSize: 13,
                borderBottom: "1px solid #f0f0f0",
                paddingBottom: 8,
              }}
            >
              Vị trí công việc
            </div>
          </Col>
          <Col span={8}>
            <InfoItem label="Chức vụ" value={employee.position_name} />
          </Col>
          <Col span={8}>
            <InfoItem
              label="Bộ phận/Ngành hàng"
              value={employee.department_name}
            />
          </Col>
          <Col span={8}>
            <InfoItem label="Nơi làm việc" value={employee.branch_name} />
          </Col>
          <Col span={8}>
            <InfoItem label="Nhóm công việc" value={employee.work_group_name} />
          </Col>
          <Col span={8}>
            <InfoItem label="Đội bán hàng" value={employee.sales_team} />
          </Col>
          <Col span={8}>
            <InfoItem
              label="Loại hợp đồng"
              value={employee.contract_type_name}
            />
          </Col>
        </Row>
      ),
    },
    {
      key: "transfers",
      label: (
        <span>
          🔄 Điều chuyển
          {transferHistories.length > 0 && (
            <Badge
              count={transferHistories.length}
              style={{ marginLeft: 8, background: "#1677ff" }}
            />
          )}
        </span>
      ),
      children: (
        <div>
          {transferHistories.length > 0 ? (
            <Timeline
              items={transferHistories.map((t) => ({
                color: "blue",
                children: (
                  <div style={{ paddingBottom: 8 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>
                      {t.old_position_name || "---"} → {t.new_position_name || "---"}
                    </div>
                    <div style={{ color: "#8c8c8c", fontSize: 12, marginTop: 2 }}>
                      {t.old_branch_name} / {t.old_department_name} →{" "}
                      {t.new_branch_name} / {t.new_department_name}
                    </div>
                    <div style={{ color: "#8c8c8c", fontSize: 12, marginTop: 2 }}>
                      Hiệu lực: {dayjs(t.effective_date).format("DD/MM/YYYY")}
                      {t.decision_number && ` • Số QĐ: ${t.decision_number}`}
                    </div>
                    {t.reason && (
                      <div
                        style={{
                          color: "#595959",
                          fontSize: 13,
                          marginTop: 6,
                          background: "#f0f5ff",
                          padding: "6px 10px",
                          borderRadius: 6,
                        }}
                      >
                        {t.reason}
                      </div>
                    )}
                    {t.note && (
                      <div
                        style={{
                          color: "#595959",
                          fontSize: 12,
                          marginTop: 4,
                          fontStyle: "italic",
                        }}
                      >
                        {t.note}
                      </div>
                    )}
                  </div>
                ),
              }))}
            />
          ) : (
            <div style={{ textAlign: "center", color: "#8c8c8c", padding: 32 }}>
              Chưa có lịch sử điều chuyển
            </div>
          )}
        </div>
      ),
    },
    {
      key: "history",
      label: (
        <span>
          📜 Lịch sử HĐ
          {contractHistories.length > 0 && (
            <Badge
              count={contractHistories.length}
              style={{ marginLeft: 8, background: "#722ed1" }}
            />
          )}
        </span>
      ),
      children: (
        <div>
          {contractHistories.length > 0 ? (
            <Timeline
              items={contractHistories.map((h) => ({
                color: h.result === "renewed" ? "green" : "red",
                children: (
                  <div style={{ paddingBottom: 8 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>
                      {h.old_contract_type_name} →{" "}
                      {h.result === "renewed"
                        ? h.new_contract_type_name
                        : "Nghỉ việc"}
                    </div>
                    <div
                      style={{ color: "#8c8c8c", fontSize: 12, marginTop: 2 }}
                    >
                      {h.result_display} •{" "}
                      {dayjs(h.created_at).format("DD/MM/YYYY HH:mm")}
                    </div>
                    {h.note && (
                      <div
                        style={{
                          color: "#595959",
                          fontSize: 13,
                          marginTop: 6,
                          background: "#f5f5f5",
                          padding: "6px 10px",
                          borderRadius: 6,
                        }}
                      >
                        {h.note}
                      </div>
                    )}
                  </div>
                ),
              }))}
            />
          ) : (
            <div style={{ textAlign: "center", color: "#8c8c8c", padding: 32 }}>
              Chưa có lịch sử thay đổi hợp đồng
            </div>
          )}
        </div>
      ),
    },
    {
      key: "achievements",
      label: (
        <span>
          🏆 Thành tích
          {achievements.length > 0 && (
            <Badge
              count={achievements.length}
              style={{ marginLeft: 8, background: "#fa8c16" }}
            />
          )}
        </span>
      ),
      children: (
        <div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={() => { achForm.resetFields(); setAchModalOpen(true); }}
            >
              Thêm thành tích
            </Button>
          </div>
          {achievements.length > 0 ? (
            <Timeline
              items={achievements.map((a) => ({
                color: {
                  reward: "gold",
                  certificate: "blue",
                  promotion: "green",
                  bonus: "purple",
                  other: "gray",
                }[a.achievement_type] || "gray",
                children: (
                  <div style={{ paddingBottom: 8 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <Tag color={{
                          reward: "gold",
                          certificate: "blue",
                          promotion: "green",
                          bonus: "purple",
                          other: "default",
                        }[a.achievement_type]}>
                          {a.achievement_type_display}
                        </Tag>
                        <span style={{ fontWeight: 600, fontSize: 14, marginLeft: 6 }}>
                          {a.title}
                        </span>
                      </div>
                      <Popconfirm
                        title="Xóa thành tích này?"
                        onConfirm={() => handleDeleteAchievement(a.id)}
                        okText="Xóa"
                        cancelText="Hủy"
                      >
                        <Button size="small" danger icon={<DeleteOutlined />} type="text" />
                      </Popconfirm>
                    </div>
                    <div style={{ color: "#8c8c8c", fontSize: 12, marginTop: 4 }}>
                      {dayjs(a.date).format("DD/MM/YYYY")}
                      {a.issued_by && ` • ${a.issued_by}`}
                    </div>
                    {a.description && (
                      <div style={{
                        color: "#595959",
                        fontSize: 13,
                        marginTop: 6,
                        background: "#fffbe6",
                        padding: "6px 10px",
                        borderRadius: 6,
                      }}>
                        {a.description}
                      </div>
                    )}
                  </div>
                ),
              }))}
            />
          ) : (
            <div style={{ textAlign: "center", color: "#8c8c8c", padding: 32 }}>
              Chưa có thành tích nào được ghi nhận
            </div>
          )}
        </div>
      ),
    },
    {
      key: "disciplines",
      label: (
        <span>
          ⚠️ Kỷ luật
          {disciplines.length > 0 && (
            <Badge
              count={disciplines.length}
              style={{ marginLeft: 8, background: "#ff4d4f" }}
            />
          )}
        </span>
      ),
      children: (
        <div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
            <Button
              danger
              icon={<PlusOutlined />}
              onClick={() => { disForm.resetFields(); setDisModalOpen(true); }}
            >
              Ghi nhận vi phạm
            </Button>
          </div>
          {disciplines.length > 0 ? (
            <Timeline
              items={disciplines.map((d) => ({
                color: "red",
                children: (
                  <div style={{ paddingBottom: 8 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div>
                        <Tag color="red">{d.violation_type_display}</Tag>
                        <span style={{ fontWeight: 600, fontSize: 14, marginLeft: 6 }}>{d.title}</span>
                      </div>
                      <Popconfirm
                        title="Xóa vi phạm này?"
                        onConfirm={() => handleDeleteDiscipline(d.id)}
                        okText="Xóa"
                        cancelText="Hủy"
                      >
                        <Button size="small" danger icon={<DeleteOutlined />} type="text" />
                      </Popconfirm>
                    </div>
                    <div style={{ color: "#8c8c8c", fontSize: 12, marginTop: 4 }}>
                      {dayjs(d.date).format("DD/MM/YYYY")}
                      {d.issued_by && ` • ${d.issued_by}`}
                    </div>
                    <div style={{ marginTop: 6 }}>
                      <Tag color={PENALTY_COLORS[d.penalty]}>Xử lý: {d.penalty_display}</Tag>
                    </div>
                    {d.description && (
                      <div style={{
                        color: "#595959", fontSize: 13, marginTop: 6,
                        background: "#fff1f0", padding: "6px 10px", borderRadius: 6,
                      }}>
                        {d.description}
                      </div>
                    )}
                    {d.note && (
                      <div style={{ color: "#8c8c8c", fontSize: 12, marginTop: 4, fontStyle: "italic" }}>
                        {d.note}
                      </div>
                    )}
                  </div>
                ),
              }))}
            />
          ) : (
            <div style={{ textAlign: "center", color: "#8c8c8c", padding: 32 }}>
              Không có vi phạm / kỷ luật nào được ghi nhận
            </div>
          )}
        </div>
      ),
    },
    {
      key: "documents",
      label: (
        <span>
          📁 Hồ sơ tài liệu
          {documents.length > 0 && (
            <Badge
              count={documents.length}
              style={{ marginLeft: 8, background: "#52c41a" }}
            />
          )}
        </span>
      ),
      children: (
        <div>
          <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 16 }}>
            <Button
              type="primary"
              icon={<UploadOutlined />}
              onClick={() => { docForm.resetFields(); setDocModalOpen(true); }}
            >
              Upload tài liệu
            </Button>
          </div>
          {documents.length > 0 ? (
            <Table
              dataSource={documents}
              rowKey="id"
              size="small"
              pagination={false}
              columns={[
                {
                  title: "Tên tài liệu",
                  render: (_, r) => (
                    <span>
                      {getFileIcon(r.file_name)}{" "}
                      <span style={{ marginLeft: 6 }}>{r.name}</span>
                    </span>
                  ),
                },
                {
                  title: "Loại",
                  dataIndex: "doc_type_display",
                  render: (v, r) => (
                    <Tag color={DOC_TYPE_COLORS[r.doc_type]}>{v}</Tag>
                  ),
                },
                {
                  title: "Ghi chú",
                  dataIndex: "note",
                  render: (v) => v || <span style={{ color: "#ccc" }}>---</span>,
                },
                {
                  title: "Ngày upload",
                  dataIndex: "created_at",
                  render: (d) => dayjs(d).format("DD/MM/YYYY HH:mm"),
                },
                {
                  title: "",
                  render: (_, r) => (
                    <span style={{ display: "flex", gap: 8 }}>
                      <Tooltip title="Tải xuống">
                        <Button
                          size="small"
                          icon={<DownloadOutlined />}
                          href={r.file_url}
                          target="_blank"
                        />
                      </Tooltip>
                      <Popconfirm
                        title="Xóa tài liệu này?"
                        onConfirm={() => handleDeleteDocument(r.id)}
                        okText="Xóa"
                        cancelText="Hủy"
                      >
                        <Button
                          size="small"
                          danger
                          icon={<DeleteOutlined />}
                        />
                      </Popconfirm>
                    </span>
                  ),
                },
              ]}
            />
          ) : (
            <div style={{ textAlign: "center", color: "#8c8c8c", padding: 32 }}>
              Chưa có tài liệu nào được upload
            </div>
          )}
        </div>
      ),
    },
  ];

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
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          {/* Avatar */}
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "linear-gradient(135deg, #1677ff, #722ed1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 22,
              color: "white",
              fontWeight: 700,
              flexShrink: 0,
            }}
          >
            {employee.full_name?.charAt(0)}
          </div>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <h2 style={{ margin: 0, fontSize: 22 }}>{employee.full_name}</h2>
              <Tag color="blue">{employee.employee_code}</Tag>
            </div>
            <div
              style={{
                marginTop: 6,
                display: "flex",
                gap: 8,
                alignItems: "center",
              }}
            >
              <Tag color={STATUS_COLORS[employee.status]}>
                {employee.status_display}
              </Tag>
              <span style={{ color: "#8c8c8c", fontSize: 13 }}>
                {employee.position_name} • {employee.department_name} •{" "}
                {employee.branch_name}
              </span>
            </div>
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Button icon={<FilePdfOutlined />} onClick={handlePrint}>
            In PDF
          </Button>
          <Button onClick={() => navigate("/employees")}>Quay lại</Button>
        </div>
      </div>

      {/* Stats */}
      <Row gutter={12} style={{ marginBottom: 16 }}>
        {[
          {
            label: "Loại HĐ",
            value: employee.contract_type_name || "---",
            color: "#fff7e6",
            border: "#ffd591",
          },
          {
            label: "Ngày bắt đầu",
            value: employee.start_date
              ? dayjs(employee.start_date).format("DD/MM/YYYY")
              : "---",
            color: "#f0f5ff",
            border: "#adc6ff",
          },
          {
            label: "Thành tích",
            value: `${achievements.length} mục`,
            color: "#fffbe6",
            border: "#ffe58f",
          },
          {
            label: "Tài liệu",
            value: `${documents.length} file`,
            color: "#f6ffed",
            border: "#b7eb8f",
          },
        ].map((item, i) => (
          <Col span={6} key={i}>
            <div
              style={{
                background: item.color,
                border: `1px solid ${item.border}`,
                borderRadius: 8,
                padding: "10px 14px",
              }}
            >
              <div style={{ color: "#8c8c8c", fontSize: 11 }}>{item.label}</div>
              <div style={{ fontWeight: 600, fontSize: 14, marginTop: 2 }}>
                {item.value}
              </div>
            </div>
          </Col>
        ))}
      </Row>

      {/* Tabs */}
      <Card bodyStyle={{ padding: "0 24px 24px" }}>
        <Tabs items={tabItems} defaultActiveKey="personal" />
      </Card>

      {/* Modal ghi nhận vi phạm */}
      <Modal
        title="Ghi nhận vi phạm / kỷ luật"
        open={disModalOpen}
        onCancel={() => setDisModalOpen(false)}
        onOk={() => disForm.submit()}
        okText="Lưu"
        okButtonProps={{ danger: true }}
        cancelText="Hủy"
        width={500}
      >
        <Form form={disForm} layout="vertical" onFinish={handleAddDiscipline}>
          <Form.Item
            name="violation_type"
            label="Loại vi phạm"
            rules={[{ required: true, message: "Chọn loại vi phạm!" }]}
          >
            <Select placeholder="Chọn loại" options={VIOLATION_TYPE_OPTIONS} />
          </Form.Item>
          <Form.Item
            name="title"
            label="Tiêu đề"
            rules={[{ required: true, message: "Nhập tiêu đề!" }]}
          >
            <Input placeholder="VD: Đi trễ 3 lần trong tháng 3/2024" />
          </Form.Item>
          <Form.Item
            name="date"
            label="Ngày vi phạm"
            rules={[{ required: true, message: "Chọn ngày!" }]}
          >
            <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item
            name="penalty"
            label="Hình thức xử lý"
            rules={[{ required: true, message: "Chọn hình thức xử lý!" }]}
          >
            <Select placeholder="Chọn hình thức" options={PENALTY_OPTIONS} />
          </Form.Item>
          <Form.Item name="issued_by" label="Người/Bộ phận xử lý">
            <Input placeholder="VD: Trưởng bộ phận, Phòng Nhân sự..." />
          </Form.Item>
          <Form.Item name="description" label="Mô tả chi tiết">
            <Input.TextArea rows={3} placeholder="Mô tả vi phạm..." />
          </Form.Item>
          <Form.Item name="note" label="Ghi chú">
            <Input.TextArea rows={2} placeholder="Ghi chú thêm..." />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal thêm thành tích */}
      <Modal
        title="Thêm thành tích"
        open={achModalOpen}
        onCancel={() => setAchModalOpen(false)}
        onOk={() => achForm.submit()}
        okText="Lưu"
        cancelText="Hủy"
        width={500}
      >
        <Form form={achForm} layout="vertical" onFinish={handleAddAchievement}>
          <Form.Item
            name="achievement_type"
            label="Loại thành tích"
            rules={[{ required: true, message: "Chọn loại!" }]}
          >
            <Select
              placeholder="Chọn loại"
              options={[
                { value: "reward", label: "🏅 Khen thưởng" },
                { value: "certificate", label: "📜 Bằng khen/Chứng nhận" },
                { value: "promotion", label: "⬆️ Thăng chức" },
                { value: "bonus", label: "💰 Thưởng hiệu suất" },
                { value: "other", label: "📌 Khác" },
              ]}
            />
          </Form.Item>
          <Form.Item
            name="title"
            label="Tiêu đề"
            rules={[{ required: true, message: "Nhập tiêu đề!" }]}
          >
            <Input placeholder="VD: Nhân viên xuất sắc quý 1/2024" />
          </Form.Item>
          <Form.Item
            name="date"
            label="Ngày/Thời điểm"
            rules={[{ required: true, message: "Chọn ngày!" }]}
          >
            <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
          </Form.Item>
          <Form.Item name="issued_by" label="Đơn vị công nhận">
            <Input placeholder="VD: Ban Giám đốc, Phòng Nhân sự..." />
          </Form.Item>
          <Form.Item name="description" label="Mô tả chi tiết">
            <Input.TextArea rows={3} placeholder="Mô tả thêm về thành tích..." />
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal upload tài liệu */}
      <Modal
        title="Upload hồ sơ tài liệu"
        open={docModalOpen}
        onCancel={() => setDocModalOpen(false)}
        onOk={() => docForm.submit()}
        okText="Upload"
        cancelText="Hủy"
        confirmLoading={docUploading}
        width={480}
      >
        <Form form={docForm} layout="vertical" onFinish={handleUploadDocument}>
          <Form.Item
            name="doc_type"
            label="Loại tài liệu"
            rules={[{ required: true, message: "Chọn loại tài liệu!" }]}
          >
            <Select placeholder="Chọn loại" options={DOC_TYPE_OPTIONS} />
          </Form.Item>
          <Form.Item
            name="name"
            label="Tên tài liệu"
            rules={[{ required: true, message: "Nhập tên tài liệu!" }]}
          >
            <Input placeholder="VD: CCCD mặt trước, HĐ lao động 2024..." />
          </Form.Item>
          <Form.Item
            name="file"
            label="File"
            rules={[{ required: true, message: "Chọn file!" }]}
          >
            <Upload beforeUpload={() => false} maxCount={1} accept=".pdf,.doc,.docx,.jpg,.jpeg,.png">
              <Button icon={<UploadOutlined />}>Chọn file</Button>
            </Upload>
          </Form.Item>
          <Form.Item name="note" label="Ghi chú">
            <Input.TextArea rows={2} placeholder="Ghi chú thêm..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
