import { useEffect, useState } from "react";
import {
  Table,
  Tag,
  Card,
  Row,
  Col,
  DatePicker,
  Button,
  Badge,
  Calendar,
  Input,
  Select,
  Space,
} from "antd";
import {
  CalendarOutlined,
  UnorderedListOutlined,
  SearchOutlined,
  ClearOutlined,
  UserOutlined,
} from "@ant-design/icons";

import api from "../../api/axiosConfig";
import dayjs from "dayjs";

const STATUS_COLORS = {
  scheduled: "blue",
  done: "green",
  cancelled: "red",
  absent: "orange",
};

export default function InterviewPage() {
  const [interviews, setInterviews] = useState([]);
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState("list");
  const [filters, setFilters] = useState({
    search: "",
    interviewer: "",
    branch: null,
    status: null,
    date: null,
  });

  const fetchInterviews = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/recruitment/interviews/");
      setInterviews(data);
    } finally {
      setLoading(false);
    }
  };

  const fetchBranches = async () => {
    const { data } = await api.get("/master/branches/");
    setBranches(data);
  };

  useEffect(() => {
    fetchInterviews();
    fetchBranches();
  }, []);

  // Lọc phía frontend
  const filteredInterviews = interviews.filter((iv) => {
    if (filters.search) {
      const s = filters.search.toLowerCase();
      if (
        !iv.candidate_name?.toLowerCase().includes(s) &&
        !iv.candidate_phone?.includes(s)
      )
        return false;
    }
    if (filters.interviewer) {
      if (
        !iv.interviewer
          ?.toLowerCase()
          .includes(filters.interviewer.toLowerCase())
      )
        return false;
    }
    if (
      filters.branch &&
      iv.branch_name !== branches.find((b) => b.id === filters.branch)?.name
    )
      return false;
    if (filters.status && iv.status !== filters.status) return false;
    if (
      filters.date &&
      dayjs(iv.interview_date).format("YYYY-MM-DD") !==
        filters.date.format("YYYY-MM-DD")
    )
      return false;
    return true;
  });

  // Calendar cell render
  const dateCellRender = (date) => {
    const dayInterviews = interviews.filter(
      (iv) =>
        dayjs(iv.interview_date).format("YYYY-MM-DD") ===
        date.format("YYYY-MM-DD"),
    );
    return (
      <div>
        {dayInterviews.map((iv) => (
          <Badge
            key={iv.id}
            status={
              iv.status === "done"
                ? "success"
                : iv.status === "cancelled"
                  ? "error"
                  : "processing"
            }
            text={<span style={{ fontSize: 11 }}>{iv.candidate_name}</span>}
            style={{ display: "block" }}
          />
        ))}
      </div>
    );
  };

  const columns = [
    {
      title: "Ngày giờ PV",
      dataIndex: "interview_date",
      render: (date) => dayjs(date).format("DD/MM/YYYY HH:mm"),
      sorter: (a, b) =>
        dayjs(a.interview_date).unix() - dayjs(b.interview_date).unix(),
      defaultSortOrder: "ascend",
    },
    {
      title: "Ứng viên",
      dataIndex: "candidate_name",
      render: (name) => <strong>{name}</strong>,
    },
    { title: "Vị trí", dataIndex: "position_name" },
    { title: "Nơi ứng tuyển", dataIndex: "branch_name" },
    { title: "Người PV", dataIndex: "interviewer" },
    { title: "Địa điểm", dataIndex: "location", render: (v) => v || "---" },
    { title: "SĐT ứng viên", dataIndex: "candidate_phone" },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (status, record) => (
        <Tag color={STATUS_COLORS[status]}>{record.status_display}</Tag>
      ),
    },
  ];

  const stats = [
    { label: "Tổng lịch PV", value: interviews.length, color: "#1677ff" },
    {
      label: "Sắp diễn ra",
      value: interviews.filter((i) => i.status === "scheduled").length,
      color: "#722ed1",
    },
    {
      label: "Đã phỏng vấn",
      value: interviews.filter((i) => i.status === "done").length,
      color: "#52c41a",
    },
    {
      label: "Vắng mặt",
      value: interviews.filter((i) => i.status === "absent").length,
      color: "#fa8c16",
    },
  ];

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 24,
        }}
      >
        <h2>Lịch Phỏng vấn</h2>
        <Space>
          <Button
            icon={<UnorderedListOutlined />}
            type={viewMode === "list" ? "primary" : "default"}
            onClick={() => setViewMode("list")}
          >
            Danh sách
          </Button>
          <Button
            icon={<CalendarOutlined />}
            type={viewMode === "calendar" ? "primary" : "default"}
            onClick={() => setViewMode("calendar")}
          >
            Lịch
          </Button>
        </Space>
      </div>

      {/* Stat Cards */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        {stats.map((stat, i) => (
          <Col span={6} key={i}>
            <Card size="small" style={{ borderTop: `3px solid ${stat.color}` }}>
              <div
                style={{ fontSize: 24, fontWeight: "bold", color: stat.color }}
              >
                {stat.value}
              </div>
              <div style={{ color: "#8c8c8c", fontSize: 13 }}>{stat.label}</div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Filter Bar */}
      <Card size="small" style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="Tìm ứng viên, SĐT..."
            prefix={<SearchOutlined />}
            value={filters.search}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, search: e.target.value }))
            }
            style={{ width: 250 }}
          />
          <Input
            placeholder="Người phỏng vấn..."
            prefix={<UserOutlined />}
            value={filters.interviewer}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, interviewer: e.target.value }))
            }
            style={{ width: 180 }}
          />
          <Select
            placeholder="Chi nhánh"
            allowClear
            style={{ width: 160 }}
            value={filters.branch}
            onChange={(v) => setFilters((prev) => ({ ...prev, branch: v }))}
            options={branches.map((b) => ({ value: b.id, label: b.name }))}
          />
          <Select
            placeholder="Trạng thái"
            allowClear
            style={{ width: 180 }}
            value={filters.status}
            onChange={(v) => setFilters((prev) => ({ ...prev, status: v }))}
            options={[
              { value: "scheduled", label: "Đã lên lịch" },
              { value: "done", label: "Đã phỏng vấn" },
              { value: "cancelled", label: "Đã hủy" },
              { value: "absent", label: "Vắng mặt" },
            ]}
          />
          <DatePicker
            placeholder="Lọc theo ngày"
            style={{ width: 160 }}
            format="DD/MM/YYYY"
            value={filters.date}
            onChange={(v) => setFilters((prev) => ({ ...prev, date: v }))}
          />
          <Button
            icon={<ClearOutlined />}
            onClick={() =>
              setFilters({
                search: "",
                interviewer: "",
                branch: null,
                status: null,
                date: null,
              })
            }
          >
            Xóa filter
          </Button>
        </Space>
      </Card>

      {/* List View */}
      {viewMode === "list" && (
        <Card>
          <Table
            columns={columns}
            dataSource={filteredInterviews}
            loading={loading}
            rowKey="id"
            pagination={{ pageSize: 10 }}
          />
        </Card>
      )}

      {/* Calendar View */}
      {viewMode === "calendar" && (
        <Card>
          <Calendar cellRender={dateCellRender} />
        </Card>
      )}
    </div>
  );
}
