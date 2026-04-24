import { useEffect, useState } from "react";
import { Table, Button, Tag, Space, Input, Select, Card, Row, Col } from "antd";
import {
  PlusOutlined,
  SearchOutlined,
  ClearOutlined,
  DownloadOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import api from "../../api/axiosConfig";
import * as XLSX from "xlsx";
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

export default function ResignationListPage() {
  const [resignations, setResignations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({});
  const [filters, setFilters] = useState({
    search: "",
    status: null,
  });
  const navigate = useNavigate();

  const fetchResignations = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      const { data } = await api.get("/resignations/", { params });
      setResignations(data);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    const { data } = await api.get("/resignations/statistics/");
    setStats(data);
  };

  useEffect(() => {
    fetchResignations();
    fetchStats();
  }, [filters.search]);

  const filteredResignations = resignations.filter((r) => {
    if (filters.status && r.status !== filters.status) return false;
    return true;
  });

  const statCards = [
    { label: "Tổng đơn", value: stats.total || 0, color: "#1677ff" },
    { label: "Mới nhận", value: stats.pending || 0, color: "#8c8c8c" },
    { label: "Đang xử lý", value: stats.in_progress || 0, color: "#722ed1" },
    { label: "Hoàn tất", value: stats.completed || 0, color: "#52c41a" },
    { label: "Từ chối", value: stats.rejected || 0, color: "#ff4d4f" },
  ];

  const columns = [
    {
      title: "Mã NV",
      dataIndex: "employee_code",
      render: (code) => <Tag color="blue">{code}</Tag>,
    },
    {
      title: "Họ tên",
      dataIndex: "employee_name",
      render: (n) => <strong>{n}</strong>,
    },
    { title: "Chức vụ", dataIndex: "employee_position" },
    { title: "Chi nhánh", dataIndex: "employee_branch" },
    { title: "Loại HĐ", dataIndex: "employee_contract_type" },
    { title: "Ngày nộp đơn", dataIndex: "submitted_date" },
    { title: "Ngày nghỉ dự kiến", dataIndex: "expected_last_date" },
    {
      title: "Checklist",
      dataIndex: "checklist_progress",
      render: (pct) => (
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div
            style={{
              background: "#f0f0f0",
              borderRadius: 4,
              height: 8,
              width: 80,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                width: `${pct}%`,
                height: "100%",
                background: pct === 100 ? "#52c41a" : "#1677ff",
                borderRadius: 4,
              }}
            />
          </div>
          <span style={{ fontSize: 12 }}>{pct}%</span>
        </div>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (status, record) => (
        <Tag color={STATUS_COLORS[status]}>{record.status_display}</Tag>
      ),
    },
    {
      title: "Hành động",
      render: (_, record) => (
        <Button
          size="small"
          onClick={() => navigate(`/resignations/${record.id}`)}
        >
          Chi tiết
        </Button>
      ),
    },
  ];

  // Xuat excel
  const handleExport = () => {
    const exportData = filteredResignations.map((r) => ({
      "Mã NV": r.employee_code,
      "Họ tên": r.employee_name,
      "Chức vụ": r.employee_position,
      "Chi nhánh": r.employee_branch,
      "Loại HĐ": r.employee_contract_type || "---",
      "Loại nghỉ việc": r.resignation_type_display,
      "Ngày nộp đơn": r.submitted_date,
      "Ngày nghỉ dự kiến": r.expected_last_date,
      "Ngày nghỉ thực tế": r.actual_last_date || "---",
      Checklist: `${r.checklist_progress}%`,
      "Trạng thái": r.status_display,
    }));
    const ws = XLSX.utils.json_to_sheet(exportData);
    ws["!cols"] = Object.keys(exportData[0] || {}).map(() => ({ wch: 20 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Nghỉ việc");
    XLSX.writeFile(
      wb,
      `danh_sach_nghi_viec_${dayjs().format("DDMMYYYY")}.xlsx`,
    );
  };

  return (
    <div>
      {/* Stat Cards */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        {statCards.map((card, i) => (
          <Col span={4} key={i}>
            <Card size="small" style={{ borderTop: `3px solid ${card.color}` }}>
              <div
                style={{ fontSize: 24, fontWeight: "bold", color: card.color }}
              >
                {card.value}
              </div>
              <div style={{ color: "#8c8c8c", fontSize: 13 }}>{card.label}</div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <h2>Danh sách Đơn nghỉ việc</h2>
        <Space>
          <Button
            icon={<DownloadOutlined />}
            onClick={handleExport}
            disabled={filteredResignations.length === 0}
          >
            Xuất Excel
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate("/resignations/new")}
          >
            Tạo đơn nghỉ việc
          </Button>
        </Space>
      </div>

      {/* Filter Bar */}
      <Card size="small" style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="Tìm tên, mã nhân viên..."
            prefix={<SearchOutlined />}
            value={filters.search}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, search: e.target.value }))
            }
            style={{ width: 250 }}
          />
          <Select
            placeholder="Trạng thái"
            allowClear
            style={{ width: 200 }}
            value={filters.status}
            onChange={(v) => setFilters((prev) => ({ ...prev, status: v }))}
            options={[
              { value: "pending", label: "Mới nhận đơn" },
              { value: "manager_approved", label: "Quản lý đã duyệt" },
              { value: "hr_approved", label: "TP Nhân sự đã duyệt" },
              { value: "checklist", label: "Đang thực hiện checklist" },
              { value: "director_approved", label: "Giám đốc đã duyệt" },
              { value: "decision_issued", label: "Đã ra quyết định" },
              { value: "completed", label: "Đã đóng hồ sơ" },
              { value: "rejected", label: "Từ chối" },
            ]}
          />
          <Button
            icon={<ClearOutlined />}
            onClick={() => setFilters({ search: "", status: null })}
          >
            Xóa filter
          </Button>
        </Space>
      </Card>

      {/* Table */}
      <Table
        columns={columns}
        dataSource={filteredResignations}
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />
    </div>
  );
}
