import { useEffect, useState } from "react";
import { Table, Button, Tag, Space, Input, Select, Card, Row, Col } from "antd";
import {
  PlusOutlined,
  SearchOutlined,
  ClearOutlined,
  UploadOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import api from "../../api/axiosConfig";
import ImportCandidateModal from "../../components/recruitment/ImportCandidateModal";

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

const STATUS_OPTIONS = [
  { value: "new", label: "Mới tạo" },
  { value: "valid", label: "Hồ sơ hợp lệ" },
  { value: "invalid", label: "Hồ sơ không hợp lệ" },
  { value: "contacted", label: "Đã liên hệ - đồng ý PV" },
  { value: "rejected_contact", label: "Đã liên hệ - từ chối PV" },
  { value: "scheduled", label: "Đã có lịch phỏng vấn" },
  { value: "interviewed", label: "Đã phỏng vấn - đạt" },
  { value: "failed", label: "Đã phỏng vấn - không đạt" },
  { value: "offered", label: "Đã liên hệ offer" },
  { value: "accepted", label: "Đồng ý nhận việc" },
  { value: "declined", label: "Từ chối nhận việc" },
  { value: "onboarded", label: "Đã nhận việc" },
];

export default function CandidateListPage() {
  const [importOpen, setImportOpen] = useState(false);
  const [candidates, setCandidates] = useState([]);
  const [branches, setBranches] = useState([]);
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({});
  const [filters, setFilters] = useState({
    search: "",
    branch: null,
    position: null,
    source: null,
    status: null,
  });
  const navigate = useNavigate();

  const fetchCandidates = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      const { data } = await api.get("/recruitment/candidates/", { params });
      setCandidates(data);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    const { data } = await api.get("/recruitment/candidates/statistics/");
    setStats(data);
  };

  const fetchMasterData = async () => {
    const [branchRes, positionRes] = await Promise.all([
      api.get("/master/branches/"),
      api.get("/master/positions/"),
    ]);
    setBranches(branchRes.data);
    setPositions(positionRes.data);
  };

  useEffect(() => {
    fetchCandidates();
    fetchStats();
    fetchMasterData();
  }, [filters.search]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleClearFilters = () => {
    setFilters({
      search: "",
      branch: null,
      position: null,
      source: null,
      status: null,
    });
  };

  const filteredCandidates = candidates.filter((c) => {
    if (filters.branch && c.branch !== filters.branch) return false;
    if (filters.position && c.position !== filters.position) return false;
    if (filters.source && c.source !== filters.source) return false;
    if (filters.status && c.status !== filters.status) return false;
    return true;
  });

  const statCards = [
    { label: "Tổng ứng viên", value: stats.total || 0, color: "#1677ff" },
    { label: "Mới tạo", value: stats.new || 0, color: "#8c8c8c" },
    {
      label: "Đang phỏng vấn",
      value: stats.interviewing || 0,
      color: "#722ed1",
    },
    { label: "Đã phỏng vấn đạt", value: stats.passed || 0, color: "#52c41a" },
    { label: "Đã nhận việc", value: stats.onboarded || 0, color: "#13c2c2" },
  ];

  const columns = [
    { title: "Họ tên", dataIndex: "full_name" },
    { title: "Số điện thoại", dataIndex: "phone" },
    { title: "Vị trí", dataIndex: "position_name" },
    { title: "Nơi ứng tuyển", dataIndex: "branch_name" },
    { title: "Nguồn", dataIndex: "source_display" },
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
          onClick={() => navigate(`/candidates/${record.id}`)}
        >
          Chi tiết
        </Button>
      ),
    },
  ];

  return (
    <div>
      {/* Stat Cards */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        {statCards.map((card, index) => (
          <Col span={4} key={index}>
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
        <h2>Danh sách Ứng viên</h2>
        <Space>
          <Button icon={<UploadOutlined />} onClick={() => setImportOpen(true)}>
            Import Excel
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate("/candidates/new")}
          >
            Thêm ứng viên
          </Button>
        </Space>
      </div>

      {/* Filter Bar */}
      <Card size="small" style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="Tìm tên, SĐT, email..."
            prefix={<SearchOutlined />}
            value={filters.search}
            onChange={(e) => handleFilterChange("search", e.target.value)}
            style={{ width: 220 }}
          />
          <Select
            placeholder="Chi nhánh"
            allowClear
            style={{ width: 160 }}
            value={filters.branch}
            onChange={(v) => handleFilterChange("branch", v)}
            options={branches.map((b) => ({ value: b.id, label: b.name }))}
          />
          <Select
            placeholder="Vị trí"
            allowClear
            style={{ width: 160 }}
            value={filters.position}
            onChange={(v) => handleFilterChange("position", v)}
            options={positions.map((p) => ({ value: p.id, label: p.name }))}
          />
          <Select
            placeholder="Nguồn"
            allowClear
            style={{ width: 160 }}
            value={filters.source}
            onChange={(v) => handleFilterChange("source", v)}
            options={[
              { value: "facebook", label: "Facebook" },
              { value: "website", label: "Website" },
              { value: "referral", label: "Giới thiệu" },
              { value: "walk_in", label: "Tự đến" },
              { value: "other", label: "Khác" },
            ]}
          />
          <Select
            placeholder="Trạng thái"
            allowClear
            style={{ width: 200 }}
            value={filters.status}
            onChange={(v) => handleFilterChange("status", v)}
            options={STATUS_OPTIONS}
          />
          <Button icon={<ClearOutlined />} onClick={handleClearFilters}>
            Xóa filter
          </Button>
        </Space>
      </Card>

      {/* Table */}
      <Table
        columns={columns}
        dataSource={filteredCandidates}
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />

      {/* Import Modal */}
      <ImportCandidateModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onSuccess={() => {
          setImportOpen(false);
          fetchCandidates();
          fetchStats();
        }}
        branches={branches}
        positions={positions}
      />
    </div>
  );
}
