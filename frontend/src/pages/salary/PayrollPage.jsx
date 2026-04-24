import { useEffect, useState } from "react";
import {
  Table, Button, Modal, Form, Select, Tag, Space, message, Card,
  Row, Col, Descriptions, Divider, Upload, Alert, Progress, Tooltip,
} from "antd";
import {
  DownloadOutlined, UploadOutlined, EyeOutlined, CheckCircleOutlined, DollarOutlined,
} from "@ant-design/icons";
import api from "../../api/axiosConfig";
import dayjs from "dayjs";

const STATUS_COLOR  = { draft: "default", approved: "blue", paid: "green" };
const STATUS_LABEL  = { draft: "Nháp", approved: "Đã duyệt", paid: "Đã thanh toán" };
const MONTHS        = Array.from({ length: 12 }, (_, i) => ({ value: i + 1, label: `Tháng ${i + 1}` }));
const currentYear   = dayjs().year();
const YEARS         = Array.from({ length: 5 }, (_, i) => ({ value: currentYear - i, label: `${currentYear - i}` }));

export default function PayrollPage() {
  const [payrolls, setPayrolls]       = useState([]);
  const [structures, setStructures]   = useState([]);
  const [loading, setLoading]         = useState(false);

  // Filters
  const [filterMonth, setFilterMonth]         = useState(dayjs().month() + 1);
  const [filterYear, setFilterYear]           = useState(currentYear);
  const [filterStructure, setFilterStructure] = useState(null);
  const [filterStatus, setFilterStatus]       = useState(null);

  // Detail modal
  const [detailModal, setDetailModal]   = useState(false);
  const [selectedPayroll, setSelectedPayroll] = useState(null);
  const [detailLoading, setDetailLoading]     = useState(false);

  // Template modal
  const [templateModal, setTemplateModal] = useState(false);
  const [templateForm]                    = Form.useForm();

  // Upload state
  const [uploading, setUploading]       = useState(false);
  const [uploadResult, setUploadResult] = useState(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterMonth)     params.month     = filterMonth;
      if (filterYear)      params.year      = filterYear;
      if (filterStructure) params.structure = filterStructure;
      if (filterStatus)    params.status    = filterStatus;
      const { data } = await api.get("/salary/payrolls/", { params });
      setPayrolls(data);
    } finally {
      setLoading(false);
    }
  };

  const fetchStructures = async () => {
    const { data } = await api.get("/salary/structures/?is_active=true");
    setStructures(data);
  };

  useEffect(() => { fetchStructures(); }, []);
  useEffect(() => { fetchData(); }, [filterMonth, filterYear, filterStructure, filterStatus]);

  // ---- Detail ----
  const openDetail = async (record) => {
    setDetailLoading(true);
    setDetailModal(true);
    try {
      const { data } = await api.get(`/salary/payrolls/${record.id}/`);
      setSelectedPayroll(data);
    } finally {
      setDetailLoading(false);
    }
  };

  // ---- Approve / Mark paid ----
  const handleApprove = async (id) => {
    try {
      await api.post(`/salary/payrolls/${id}/approve/`);
      message.success("Đã duyệt bảng lương");
      fetchData();
      if (selectedPayroll?.id === id) {
        const { data } = await api.get(`/salary/payrolls/${id}/`);
        setSelectedPayroll(data);
      }
    } catch (e) {
      message.error(e.response?.data?.error || "Có lỗi xảy ra!");
    }
  };

  const handleMarkPaid = async (id) => {
    try {
      await api.post(`/salary/payrolls/${id}/mark_paid/`);
      message.success("Đã đánh dấu thanh toán");
      fetchData();
      if (selectedPayroll?.id === id) {
        const { data } = await api.get(`/salary/payrolls/${id}/`);
        setSelectedPayroll(data);
      }
    } catch (e) {
      message.error(e.response?.data?.error || "Có lỗi xảy ra!");
    }
  };

  // ---- Download template ----
  const handleDownloadTemplate = async () => {
    const values = await templateForm.validateFields();
    try {
      const response = await api.get("/salary/payrolls/generate_template/", {
        params: { structure: values.structure, month: values.month, year: values.year },
        responseType: "blob",
      });
      const url  = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href  = url;
      const structureName = structures.find((s) => s.id === values.structure)?.name || "template";
      link.setAttribute("download", `bang_luong_${values.month}_${values.year}_${structureName}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTemplateModal(false);
    } catch {
      message.error("Có lỗi khi tải template!");
    }
  };

  // ---- Upload ----
  const handleUpload = async ({ file }) => {
    setUploading(true);
    setUploadResult(null);
    const formData = new FormData();
    formData.append("file", file);
    try {
      const { data } = await api.post("/salary/payrolls/upload/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setUploadResult(data);
      message.success(data.message);
      fetchData();
    } catch (e) {
      message.error(e.response?.data?.error || "Upload thất bại!");
    } finally {
      setUploading(false);
    }
    return false; // ngăn antd tự upload
  };

  // ---- Group item_values by section ----
  const groupBySectionAndRender = (itemValues) => {
    if (!itemValues?.length) return null;
    const sorted = [...itemValues].sort(
      (a, b) => a.section_order - b.section_order || a.item_order - b.item_order
    );
    const sections = {};
    sorted.forEach((iv) => {
      const key = iv.section_code;
      if (!sections[key]) sections[key] = { code: iv.section_code, name: iv.section_name, items: [] };
      sections[key].items.push(iv);
    });

    return Object.values(sections).map((sec) => (
      <div key={sec.code} style={{ marginBottom: 16 }}>
        <div style={{ fontWeight: 700, background: "#1F4E79", color: "#fff", padding: "4px 12px", borderRadius: 4, marginBottom: 6 }}>
          {sec.code}. {sec.name}
        </div>
        {sec.items.map((iv) => (
          <div
            key={iv.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "5px 12px",
              background: iv.is_kpi ? "#f6ffed" : "#fafafa",
              borderBottom: "1px solid #f0f0f0",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <span style={{ color: "#888", fontSize: 12, minWidth: 40 }}>
                {iv.section_code}.{iv.item_code}
              </span>
              <span>{iv.item_name}</span>
              {iv.is_kpi && iv.kpi_score != null && (
                <Tag color={iv.kpi_score >= 100 ? "green" : iv.kpi_score >= 80 ? "blue" : "orange"} style={{ fontSize: 11 }}>
                  {Number(iv.kpi_score).toFixed(1)}%
                </Tag>
              )}
            </div>
            <div style={{ textAlign: "right" }}>
              {iv.is_kpi && iv.actual_value != null && (
                <div style={{ fontSize: 11, color: "#888" }}>
                  Thực tế: {Number(iv.actual_value).toLocaleString("vi-VN")} {iv.target_unit}
                  {iv.target_value && ` / ${Number(iv.target_value).toLocaleString("vi-VN")}`}
                </div>
              )}
              <strong style={{ color: "#1677ff" }}>
                {Number(iv.value).toLocaleString("vi-VN")} ₫
              </strong>
            </div>
          </div>
        ))}
        {/* Tổng section */}
        <div style={{ display: "flex", justifyContent: "space-between", padding: "5px 12px", borderBottom: "1px solid #ddd" }}>
          <span style={{ fontWeight: 600 }}>Cộng {sec.name}</span>
          <strong>
            {sec.items.reduce((s, iv) => s + Number(iv.value), 0).toLocaleString("vi-VN")} ₫
          </strong>
        </div>
      </div>
    ));
  };

  // ---- Columns ----
  const columns = [
    { title: "Mã NV", dataIndex: "employee_code", width: 110 },
    { title: "Họ tên", dataIndex: "employee_name" },
    { title: "Cơ cấu lương", dataIndex: "structure_name" },
    {
      title: "Tháng",
      width: 90,
      render: (_, r) => `${r.month}/${r.year}`,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      width: 130,
      render: (val) => <Tag color={STATUS_COLOR[val]}>{STATUS_LABEL[val]}</Tag>,
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 160,
      render: (_, record) => (
        <Space>
          <Tooltip title="Xem chi tiết">
            <Button size="small" icon={<EyeOutlined />} onClick={() => openDetail(record)} />
          </Tooltip>
          {record.status === "draft" && (
            <Tooltip title="Duyệt">
              <Button
                size="small" type="primary" icon={<CheckCircleOutlined />}
                onClick={() => handleApprove(record.id)}
              />
            </Tooltip>
          )}
          {record.status === "approved" && (
            <Tooltip title="Đánh dấu đã trả lương">
              <Button
                size="small" icon={<DollarOutlined />}
                style={{ color: "green", borderColor: "green" }}
                onClick={() => handleMarkPaid(record.id)}
              />
            </Tooltip>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0 }}>Bảng lương</h2>
        <Space>
          <Button icon={<DownloadOutlined />} onClick={() => { templateForm.resetFields(); setTemplateModal(true); }}>
            Tải template
          </Button>
          <Upload beforeUpload={() => false} customRequest={handleUpload} showUploadList={false} accept=".xlsx">
            <Button type="primary" icon={<UploadOutlined />} loading={uploading}>
              Upload bảng lương
            </Button>
          </Upload>
        </Space>
      </div>

      {/* Upload result */}
      {uploadResult && (
        <Alert
          style={{ marginBottom: 16 }}
          type={uploadResult.errors?.length ? "warning" : "success"}
          message={uploadResult.message}
          description={
            uploadResult.errors?.length > 0 && (
              <ul style={{ margin: 0, paddingLeft: 16 }}>
                {uploadResult.errors.map((e, i) => (
                  <li key={i}>Dòng {e.row}: {e.error}</li>
                ))}
              </ul>
            )
          }
          closable
          onClose={() => setUploadResult(null)}
        />
      )}

      {/* Filters */}
      <Card size="small" style={{ marginBottom: 16 }}>
        <Row gutter={12}>
          <Col span={4}>
            <Select
              placeholder="Tháng"
              style={{ width: "100%" }}
              value={filterMonth}
              onChange={setFilterMonth}
              allowClear
              options={MONTHS}
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="Năm"
              style={{ width: "100%" }}
              value={filterYear}
              onChange={setFilterYear}
              allowClear
              options={YEARS}
            />
          </Col>
          <Col span={6}>
            <Select
              placeholder="Cơ cấu lương"
              style={{ width: "100%" }}
              value={filterStructure}
              onChange={setFilterStructure}
              allowClear
              options={structures.map((s) => ({ value: s.id, label: s.name }))}
            />
          </Col>
          <Col span={4}>
            <Select
              placeholder="Trạng thái"
              style={{ width: "100%" }}
              value={filterStatus}
              onChange={setFilterStatus}
              allowClear
              options={Object.entries(STATUS_LABEL).map(([k, v]) => ({ value: k, label: v }))}
            />
          </Col>
        </Row>
      </Card>

      <Table
        rowKey="id"
        columns={columns}
        dataSource={payrolls}
        loading={loading}
        pagination={{ pageSize: 20 }}
      />

      {/* ---- Modal tải template ---- */}
      <Modal
        title="Tải template bảng lương"
        open={templateModal}
        onOk={handleDownloadTemplate}
        onCancel={() => setTemplateModal(false)}
        okText="Tải xuống" cancelText="Hủy"
      >
        <Form form={templateForm} layout="vertical" style={{ marginTop: 16 }}>
          <Form.Item name="structure" label="Cơ cấu lương" rules={[{ required: true }]}>
            <Select
              placeholder="Chọn cơ cấu..."
              options={structures.map((s) => ({ value: s.id, label: s.name }))}
            />
          </Form.Item>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            <Form.Item name="month" label="Tháng" rules={[{ required: true }]} initialValue={dayjs().month() + 1}>
              <Select options={MONTHS} />
            </Form.Item>
            <Form.Item name="year" label="Năm" rules={[{ required: true }]} initialValue={currentYear}>
              <Select options={YEARS} />
            </Form.Item>
          </div>
        </Form>
      </Modal>

      {/* ---- Modal chi tiết bảng lương ---- */}
      <Modal
        title={
          selectedPayroll
            ? `Bảng lương tháng ${selectedPayroll.month}/${selectedPayroll.year} — ${selectedPayroll.employee_name}`
            : "Chi tiết bảng lương"
        }
        open={detailModal}
        onCancel={() => setDetailModal(false)}
        footer={
          selectedPayroll ? (
            <Space>
              {selectedPayroll.status === "draft" && (
                <Button type="primary" icon={<CheckCircleOutlined />}
                  onClick={() => handleApprove(selectedPayroll.id)}>
                  Duyệt bảng lương
                </Button>
              )}
              {selectedPayroll.status === "approved" && (
                <Button icon={<DollarOutlined />} style={{ color: "green", borderColor: "green" }}
                  onClick={() => handleMarkPaid(selectedPayroll.id)}>
                  Đánh dấu đã trả lương
                </Button>
              )}
              <Button onClick={() => setDetailModal(false)}>Đóng</Button>
            </Space>
          ) : null
        }
        width={680}
        loading={detailLoading}
      >
        {selectedPayroll && (
          <>
            <Descriptions size="small" column={2} style={{ marginBottom: 16 }}>
              <Descriptions.Item label="Nhân viên">
                <strong>{selectedPayroll.employee_name}</strong> ({selectedPayroll.employee_code})
              </Descriptions.Item>
              <Descriptions.Item label="Vị trí">{selectedPayroll.employee_position}</Descriptions.Item>
              <Descriptions.Item label="Phòng ban">{selectedPayroll.employee_department}</Descriptions.Item>
              <Descriptions.Item label="Cơ cấu lương">{selectedPayroll.structure_name}</Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <Tag color={STATUS_COLOR[selectedPayroll.status]}>{STATUS_LABEL[selectedPayroll.status]}</Tag>
              </Descriptions.Item>
              {selectedPayroll.approved_by && (
                <Descriptions.Item label="Người duyệt">{selectedPayroll.approved_by}</Descriptions.Item>
              )}
            </Descriptions>

            <Divider style={{ margin: "8px 0" }} />

            {groupBySectionAndRender(selectedPayroll.item_values)}

            {/* Tổng cuối */}
            {selectedPayroll.item_values?.length > 0 && (
              <div style={{ display: "flex", justifyContent: "space-between", padding: "8px 12px", background: "#1F4E79", color: "#fff", borderRadius: 4, marginTop: 8 }}>
                <strong style={{ fontSize: 15 }}>TỔNG CỘNG</strong>
                <strong style={{ fontSize: 15 }}>
                  {selectedPayroll.item_values
                    .reduce((s, iv) => s + Number(iv.value), 0)
                    .toLocaleString("vi-VN")} ₫
                </strong>
              </div>
            )}

            {/* KPI summary */}
            {selectedPayroll.item_values?.some((iv) => iv.is_kpi) && (
              <>
                <Divider style={{ margin: "12px 0 8px" }}>Tóm tắt KPI</Divider>
                {selectedPayroll.item_values
                  .filter((iv) => iv.is_kpi && iv.kpi_score != null)
                  .map((iv) => (
                    <div key={iv.id} style={{ marginBottom: 6 }}>
                      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 2 }}>
                        <span>{iv.section_code}.{iv.item_code} {iv.item_name}</span>
                        <span style={{ color: iv.kpi_score >= 100 ? "green" : iv.kpi_score >= 80 ? "#1677ff" : "orange" }}>
                          {Number(iv.kpi_score).toFixed(1)}%
                        </span>
                      </div>
                      <Progress
                        percent={Math.min(Number(iv.kpi_score), 100)}
                        size="small"
                        strokeColor={iv.kpi_score >= 100 ? "#52c41a" : iv.kpi_score >= 80 ? "#1677ff" : "#fa8c16"}
                        showInfo={false}
                      />
                    </div>
                  ))}
              </>
            )}
          </>
        )}
      </Modal>
    </div>
  );
}
