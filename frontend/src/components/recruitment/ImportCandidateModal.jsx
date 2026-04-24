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
import { downloadCandidateTemplate } from "../../utils/importTemplate";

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

const parseDate = (dateVal) => {
  if (!dateVal) return null;
  const str = dateVal.toString().trim();
  const parts = str.split("/");
  if (parts.length === 3) {
    return `${parts[2]}-${parts[1].padStart(2, "0")}-${parts[0].padStart(2, "0")}`;
  }
  return null;
};

export default function ImportCandidateModal({
  open,
  onClose,
  onSuccess,
  branches,
  positions,
}) {
  const [step, setStep] = useState(0);
  const [previewData, setPreviewData] = useState([]);
  const [errors, setErrors] = useState([]);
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
      const errs = [];

      dataRows.forEach((row, idx) => {
        const rowNum = idx + 2;
        const rowErrors = [];

        const fullName = row[0]?.toString().trim();
        const genderRaw = row[1]?.toString().trim();
        const birthDateRaw = row[2]?.toString().trim();
        const address = row[3]?.toString().trim();
        const educationRaw = row[4]?.toString().trim();
        const phone = row[5]?.toString().trim();
        const email = row[6]?.toString().trim() || null;
        const sourceRaw = row[7]?.toString().trim();
        const branchName = row[8]?.toString().trim();
        const positionName = row[9]?.toString().trim();

        if (!fullName) rowErrors.push("Thiếu họ tên");
        if (!GENDER_MAP[genderRaw]) rowErrors.push("Giới tính không hợp lệ");
        if (!parseDate(birthDateRaw))
          rowErrors.push("Ngày sinh không đúng định dạng DD/MM/YYYY");
        if (!address) rowErrors.push("Thiếu nơi ở");
        if (!EDUCATION_MAP[educationRaw])
          rowErrors.push("Trình độ không hợp lệ");
        if (!phone) rowErrors.push("Thiếu số điện thoại");
        if (!SOURCE_MAP[sourceRaw]) rowErrors.push("Nguồn không hợp lệ");

        const branch = branches.find(
          (b) => b.name.toLowerCase() === branchName?.toLowerCase(),
        );
        const position = positions.find(
          (p) => p.name.toLowerCase() === positionName?.toLowerCase(),
        );

        if (!branch) rowErrors.push(`Chi nhánh "${branchName}" không tồn tại`);
        if (!position) rowErrors.push(`Vị trí "${positionName}" không tồn tại`);

        parsed.push({
          key: idx,
          row: rowNum,
          full_name: fullName,
          gender: GENDER_MAP[genderRaw],
          birth_date: parseDate(birthDateRaw),
          current_address: address,
          education: EDUCATION_MAP[educationRaw],
          phone,
          email,
          source: SOURCE_MAP[sourceRaw],
          branch: branch?.id,
          position: position?.id,
          branch_name: branchName,
          position_name: positionName,
          errors: rowErrors,
          status: rowErrors.length === 0 ? "valid" : "error",
        });

        if (rowErrors.length > 0) {
          errs.push({ row: rowNum, errors: rowErrors });
        }
      });

      setPreviewData(parsed);
      setErrors(errs);
      setStep(1);
    };
    reader.readAsBinaryString(file);
    return false;
  };

  const handleImport = async () => {
    const validRows = previewData.filter((r) => r.status === "valid");
    if (validRows.length === 0) {
      message.error("Không có dòng hợp lệ để import!");
      return;
    }

    setLoading(true);
    try {
      let successCount = 0;
      for (const row of validRows) {
        await api.post("/recruitment/candidates/", {
          full_name: row.full_name,
          gender: row.gender,
          birth_date: row.birth_date,
          current_address: row.current_address,
          education: row.education,
          phone: row.phone,
          email: row.email,
          source: row.source,
          branch: row.branch,
          position: row.position,
        });
        successCount++;
      }
      message.success(`Import thành công ${successCount} ứng viên!`);
      setStep(2);
      onSuccess();
    } catch {
      message.error("Có lỗi xảy ra khi import!");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep(0);
    setPreviewData([]);
    setErrors([]);
    onClose();
  };

  const previewColumns = [
    { title: "Dòng", dataIndex: "row", width: 60 },
    { title: "Họ tên", dataIndex: "full_name" },
    { title: "SĐT", dataIndex: "phone" },
    { title: "Chi nhánh", dataIndex: "branch_name" },
    { title: "Vị trí", dataIndex: "position_name" },
    {
      title: "Trạng thái",
      dataIndex: "status",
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

  const validCount = previewData.filter((r) => r.status === "valid").length;
  const errorCount = previewData.filter((r) => r.status === "error").length;

  return (
    <Modal
      title="Import danh sách ứng viên"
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

      {/* Bước 0 - Upload */}
      {step === 0 && (
        <div style={{ textAlign: "center", padding: "24px 0" }}>
          <Space orientation="vertical" size="large" style={{ width: "100%" }}>
            <Alert
              title="Hướng dẫn"
              description="Tải file template về, điền thông tin ứng viên theo đúng định dạng, sau đó upload lên hệ thống."
              type="info"
              showIcon
            />
            <Button
              icon={<DownloadOutlined />}
              onClick={downloadCandidateTemplate}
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

      {/* Bước 1 - Preview */}
      {step === 1 && (
        <div>
          <Space style={{ marginBottom: 16 }}>
            <Tag color="green">✅ Hợp lệ: {validCount}</Tag>
            <Tag color="red">❌ Lỗi: {errorCount}</Tag>
            <Tag>Tổng: {previewData.length}</Tag>
          </Space>

          {errorCount > 0 && (
            <Alert
              message={`Có ${errorCount} dòng lỗi sẽ không được import. Chỉ import các dòng hợp lệ.`}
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
              Import {validCount} ứng viên hợp lệ
            </Button>
          </div>
        </div>
      )}

      {/* Bước 2 - Hoàn tất */}
      {step === 2 && (
        <div style={{ textAlign: "center", padding: "24px 0" }}>
          <CheckCircleOutlined style={{ fontSize: 64, color: "#52c41a" }} />
          <h3 style={{ marginTop: 16 }}>
            Import thành công {validCount} ứng viên!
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
