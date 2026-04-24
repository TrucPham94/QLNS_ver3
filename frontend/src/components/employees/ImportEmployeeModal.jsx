import { useState } from "react";
import {
  Modal,
  Button,
  Table,
  Tag,
  Upload,
  message,
  Alert,
  Space,
  Steps,
} from "antd";
import {
  UploadOutlined,
  DownloadOutlined,
  CheckCircleOutlined,
  WarningOutlined,
} from "@ant-design/icons";
import * as XLSX from "xlsx";
import api from "../../api/axiosConfig";
import { downloadEmployeeTemplate } from "../../utils/importTemplate";

const GENDER_MAP = { Nam: "male", Nữ: "female" };
const EDUCATION_MAP = {
  THPT: "thpt",
  "Trung cấp": "trung_cap",
  "Cao đẳng": "cao_dang",
  "Đại học": "dai_hoc",
  "Sau đại học": "sau_dai_hoc",
  Khác: "khac",
};
const SOURCE_MAP = {
  Facebook: "facebook",
  Website: "website",
  "Giới thiệu": "referral",
  "Tự đến": "walk_in",
  Khác: "other",
};
const MARITAL_MAP = {
  "Độc thân": "single",
  "Đã kết hôn": "married",
  "Đã ly hôn": "divorced",
  Góa: "widowed",
};
const RELATION_MAP = {
  "Cha/Mẹ": "parent",
  "Anh/Chị/Em": "sibling",
  "Vợ/Chồng": "spouse",
  Con: "child",
  Khác: "other",
};

const parseDate = (dateVal) => {
  if (!dateVal) return null;
  const str = dateVal.toString().trim();
  const parts = str.split("/");
  if (parts.length === 3) {
    return `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
  }
  return null;
};

export default function ImportEmployeeModal({
  open,
  onClose,
  onSuccess,
  branches,
  departments,
  positions,
  contractTypes,
  workGroups,
}) {
  const [step, setStep] = useState(0);
  const [previewData, setPreviewData] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = (file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const wb = XLSX.read(e.target.result, {
        type: "binary",
        cellDates: true,
        dateNF: "dd/mm/yyyy",
      });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, {
        header: 1,
        raw: false,
        dateNF: "dd/mm/yyyy",
      });

      const dataRows = rows.slice(1).filter((row) => row.some((cell) => cell));
      const parsed = [];

      dataRows.forEach((row, idx) => {
        const rowErrors = [];

        // Bắt buộc (index 0-19)
        const full_name = row[0]?.toString().trim();
        const genderRaw = row[1]?.toString().trim();
        const birthDateRaw = row[2]?.toString().trim();
        const hometown = row[3]?.toString().trim();
        const ethnicity = row[4]?.toString().trim();
        const nationality = row[5]?.toString().trim();
        const cccd = row[6]?.toString().trim();
        const idIssueDateRaw = row[7]?.toString().trim();
        const id_issue_place = row[8]?.toString().trim();
        const permanent_address = row[9]?.toString().trim();
        const phone = row[10]?.toString().trim();
        const email = row[11]?.toString().trim();
        const educationRaw = row[12]?.toString().trim();
        const sourceRaw = row[13]?.toString().trim();
        const maritalRaw = row[14]?.toString().trim();
        const positionName = row[15]?.toString().trim();
        const deptName = row[16]?.toString().trim();
        const branchName = row[17]?.toString().trim();
        const startDateRaw = row[18]?.toString().trim();
        const contractTypeName = row[19]?.toString().trim();

        // Không bắt buộc (index 20+)
        const id_card = row[20]?.toString().trim() || "";
        const current_address = row[21]?.toString().trim() || "";
        const tax_code = row[22]?.toString().trim() || "";
        const tax_info = row[23]?.toString().trim() || "";
        const professional_level = row[24]?.toString().trim() || "";
        const major = row[25]?.toString().trim() || "";
        const other_certificate = row[26]?.toString().trim() || "";
        const relative1_name = row[27]?.toString().trim() || "";
        const relative1_relation =
          RELATION_MAP[row[28]?.toString().trim()] || "";
        const relative1_phone = row[29]?.toString().trim() || "";
        const relative2_name = row[30]?.toString().trim() || "";
        const relative2_relation =
          RELATION_MAP[row[31]?.toString().trim()] || "";
        const relative2_phone = row[32]?.toString().trim() || "";
        const sales_team = row[33]?.toString().trim() || "";
        const workGroupName = row[34]?.toString().trim() || "";
        const request_number = row[35]?.toString().trim() || "";
        const decision_number = row[36]?.toString().trim() || "";

        // Validate bắt buộc
        if (!full_name) rowErrors.push("Thiếu họ tên");
        if (!GENDER_MAP[genderRaw]) rowErrors.push("Giới tính không hợp lệ");
        if (!parseDate(birthDateRaw))
          rowErrors.push("Ngày sinh không đúng định dạng");
        if (!hometown) rowErrors.push("Thiếu quê quán");
        if (!ethnicity) rowErrors.push("Thiếu dân tộc");
        if (!nationality) rowErrors.push("Thiếu quốc tịch");
        if (!cccd) rowErrors.push("Thiếu CCCD");
        if (!parseDate(idIssueDateRaw))
          rowErrors.push("Ngày cấp không đúng định dạng");
        if (!id_issue_place) rowErrors.push("Thiếu nơi cấp");
        if (!permanent_address) rowErrors.push("Thiếu địa chỉ thường trú");
        if (!phone) rowErrors.push("Thiếu SĐT");
        if (!email) rowErrors.push("Thiếu email");
        if (!EDUCATION_MAP[educationRaw])
          rowErrors.push("Trình độ không hợp lệ");
        if (!SOURCE_MAP[sourceRaw]) rowErrors.push("Nguồn không hợp lệ");
        if (!MARITAL_MAP[maritalRaw])
          rowErrors.push("Tình trạng hôn nhân không hợp lệ");
        if (!parseDate(startDateRaw))
          rowErrors.push("Ngày bắt đầu không đúng định dạng");

        const branch = branches.find(
          (b) => b.name.toLowerCase() === branchName?.toLowerCase(),
        );
        const dept = departments.find(
          (d) => d.name.toLowerCase() === deptName?.toLowerCase(),
        );
        const position = positions.find(
          (p) => p.name.toLowerCase() === positionName?.toLowerCase(),
        );
        const contractType = contractTypes.find(
          (c) => c.name.toLowerCase() === contractTypeName?.toLowerCase(),
        );
        const workGroup = workGroups.find(
          (w) => w.name.toLowerCase() === workGroupName?.toLowerCase(),
        );

        if (!branch) rowErrors.push(`Chi nhánh "${branchName}" không tồn tại`);
        if (!dept) rowErrors.push(`Bộ phận "${deptName}" không tồn tại`);
        if (!position)
          rowErrors.push(`Chức vụ "${positionName}" không tồn tại`);
        if (!contractType)
          rowErrors.push(`Loại HĐ "${contractTypeName}" không tồn tại`);

        parsed.push({
          key: idx,
          row: idx + 2,
          full_name,
          gender: GENDER_MAP[genderRaw],
          birth_date: parseDate(birthDateRaw),
          hometown,
          ethnicity,
          nationality,
          cccd,
          id_issue_date: parseDate(idIssueDateRaw),
          id_issue_place,
          permanent_address,
          phone,
          email,
          education: EDUCATION_MAP[educationRaw],
          source: SOURCE_MAP[sourceRaw],
          marital_status: MARITAL_MAP[maritalRaw],
          start_date: parseDate(startDateRaw),
          id_card,
          current_address,
          tax_code,
          tax_info,
          professional_level,
          major,
          other_certificate,
          relative1_name,
          relative1_relation,
          relative1_phone,
          relative2_name,
          relative2_relation,
          relative2_phone,
          sales_team,
          branch: branch?.id,
          department: dept?.id,
          position: position?.id,
          contract_type: contractType?.id || null,
          work_group: workGroup?.id || null,
          request_number,
          decision_number,
          branch_name: branchName,
          dept_name: deptName,
          position_name: positionName,
          contract_type_name: contractTypeName,
          errors: rowErrors,
          status_valid: rowErrors.length === 0 ? "valid" : "error",
        });
      });

      setPreviewData(parsed);
      setStep(1);
    };
    reader.readAsBinaryString(file);
    return false;
  };

  const handleImport = async () => {
    const validRows = previewData.filter((r) => r.status_valid === "valid");
    if (validRows.length === 0) {
      message.error("Không có dòng hợp lệ để import!");
      return;
    }

    setLoading(true);
    try {
      let successCount = 0;
      for (const row of validRows) {
        await api.post("/employees/", {
          full_name: row.full_name,
          gender: row.gender,
          birth_date: row.birth_date,
          hometown: row.hometown,
          ethnicity: row.ethnicity,
          nationality: row.nationality,
          cccd: row.cccd,
          id_issue_date: row.id_issue_date,
          id_issue_place: row.id_issue_place,
          permanent_address: row.permanent_address,
          phone: row.phone,
          email: row.email,
          education: row.education,
          source: row.source,
          marital_status: row.marital_status,
          start_date: row.start_date,
          id_card: row.id_card,
          current_address: row.current_address,
          tax_code: row.tax_code,
          tax_info: row.tax_info,
          professional_level: row.professional_level,
          major: row.major,
          other_certificate: row.other_certificate,
          relative1_name: row.relative1_name,
          relative1_relation: row.relative1_relation,
          relative1_phone: row.relative1_phone,
          relative2_name: row.relative2_name,
          relative2_relation: row.relative2_relation,
          relative2_phone: row.relative2_phone,
          sales_team: row.sales_team,
          branch: row.branch,
          department: row.department,
          position: row.position,
          contract_type: row.contract_type,
          work_group: row.work_group,
          request_number: row.request_number,
          decision_number: row.decision_number,
        });
        successCount++;
      }
      message.success(`Import thành công ${successCount} nhân viên!`);
      setStep(2);
      onSuccess();
    } catch (err) {
      console.log(err.response?.data);
      message.error("Có lỗi xảy ra khi import!");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep(0);
    setPreviewData([]);
    onClose();
  };

  const previewColumns = [
    { title: "Dòng", dataIndex: "row", width: 60 },
    { title: "Họ tên", dataIndex: "full_name" },
    { title: "SĐT", dataIndex: "phone" },
    { title: "Chi nhánh", dataIndex: "branch_name" },
    { title: "Chức vụ", dataIndex: "position_name" },
    { title: "Loại HĐ", dataIndex: "contract_type_name" },
    {
      title: "Trạng thái",
      dataIndex: "status_valid",
      render: (status, record) =>
        status === "valid" ? (
          <Tag color="green" icon={<CheckCircleOutlined />}>
            Hợp lệ
          </Tag>
        ) : (
          <Tag color="red" icon={<WarningOutlined />}>
            {record.errors.join(", ")}
          </Tag>
        ),
    },
  ];

  const validCount = previewData.filter(
    (r) => r.status_valid === "valid",
  ).length;
  const errorCount = previewData.filter(
    (r) => r.status_valid === "error",
  ).length;

  return (
    <Modal
      title="Import danh sách nhân viên"
      open={open}
      onCancel={handleClose}
      width={900}
      footer={null}
    >
      <Steps
        current={step}
        style={{ marginBottom: 24 }}
        items={[
          { title: "Tải file lên" },
          { title: "Kiểm tra dữ liệu" },
          { title: "Hoàn tất" },
        ]}
      />

      {/* Bước 0 */}
      {step === 0 && (
        <div style={{ textAlign: "center", padding: "24px 0" }}>
          <Space direction="vertical" size="large" style={{ width: "100%" }}>
            <Alert
              title="Hướng dẫn"
              description="Tải file template về, điền thông tin nhân viên theo đúng định dạng, sau đó upload lên hệ thống."
              type="info"
              showIcon
            />
            <Button
              icon={<DownloadOutlined />}
              onClick={downloadEmployeeTemplate}
              size="large"
            >
              Tải file template (.xlsx)
            </Button>
            <Upload
              accept=".xlsx,.xls"
              beforeUpload={handleFileUpload}
              showUploadList={false}
            >
              <Button type="primary" icon={<UploadOutlined />} size="large">
                Chọn file Excel để upload
              </Button>
            </Upload>
          </Space>
        </div>
      )}

      {/* Bước 1 */}
      {step === 1 && (
        <div>
          <Space style={{ marginBottom: 16 }}>
            <Tag color="green">✅ Hợp lệ: {validCount}</Tag>
            <Tag color="red">❌ Lỗi: {errorCount}</Tag>
            <Tag>Tổng: {previewData.length}</Tag>
          </Space>

          {errorCount > 0 && (
            <Alert
              message={`Có ${errorCount} dòng lỗi sẽ không được import.`}
              type="warning"
              showIcon
              style={{ marginBottom: 16 }}
            />
          )}

          <Table
            columns={previewColumns}
            dataSource={previewData}
            rowKey="key"
            size="small"
            pagination={{ pageSize: 5 }}
          />

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 8,
              marginTop: 16,
            }}
          >
            <Button onClick={() => setStep(0)}>Quay lại</Button>
            <Button
              type="primary"
              loading={loading}
              disabled={validCount === 0}
              onClick={handleImport}
            >
              Import {validCount} nhân viên hợp lệ
            </Button>
          </div>
        </div>
      )}

      {/* Bước 2 */}
      {step === 2 && (
        <div style={{ textAlign: "center", padding: "24px 0" }}>
          <CheckCircleOutlined style={{ fontSize: 64, color: "#52c41a" }} />
          <h3 style={{ marginTop: 16 }}>
            Import thành công {validCount} nhân viên!
          </h3>
          <Button
            type="primary"
            onClick={handleClose}
            style={{ marginTop: 16 }}
          >
            Đóng
          </Button>
        </div>
      )}
    </Modal>
  );
}
