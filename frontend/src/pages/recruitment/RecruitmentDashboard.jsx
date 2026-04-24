import { useEffect, useState } from "react";
import { Card, Row, Col, Table, Tag, DatePicker, Space } from "antd";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  ResponsiveContainer,
} from "recharts";
import api from "../../api/axiosConfig";
import dayjs from "dayjs";

const { RangePicker } = DatePicker;

const STATUS_COLORS_HEX = {
  new: "#8c8c8c",
  valid: "#1677ff",
  invalid: "#ff4d4f",
  contacted: "#13c2c2",
  rejected_contact: "#fa8c16",
  scheduled: "#722ed1",
  interviewed: "#52c41a",
  failed: "#ff4d4f",
  offered: "#faad14",
  accepted: "#52c41a",
  declined: "#ff7a45",
  onboarded: "#a0d911",
};

const STATUS_LABELS = {
  new: "Mới tạo",
  valid: "Hồ sơ hợp lệ",
  invalid: "Không hợp lệ",
  contacted: "Đã liên hệ",
  rejected_contact: "Từ chối PV",
  scheduled: "Có lịch PV",
  interviewed: "PV đạt",
  failed: "PV không đạt",
  offered: "Đã offer",
  accepted: "Nhận việc",
  declined: "Từ chối",
  onboarded: "Đã onboard",
};

const FUNNEL_COLORS = ["#1677ff", "#722ed1", "#52c41a", "#faad14", "#a0d911"];

export default function RecruitmentDashboard() {
  const [candidates, setCandidates] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState([
    dayjs().startOf("month"),
    dayjs().endOf("month"),
  ]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [candidateRes, interviewRes, statsRes] = await Promise.all([
        api.get("/recruitment/candidates/"),
        api.get("/recruitment/interviews/"),
        api.get("/recruitment/candidates/statistics/"),
      ]);
      setCandidates(candidateRes.data);
      setInterviews(interviewRes.data);
      setStats(statsRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Lọc theo date range
  const filteredCandidates = candidates.filter((c) => {
    if (!dateRange || !dateRange[0] || !dateRange[1]) return true;
    const date = dayjs(c.created_at);
    return (
      date.isAfter(dateRange[0].startOf("day")) &&
      date.isBefore(dateRange[1].endOf("day"))
    );
  });

  const filteredInterviews = interviews.filter((iv) => {
    if (!dateRange || !dateRange[0] || !dateRange[1]) return true;
    const date = dayjs(iv.interview_date);
    return (
      date.isAfter(dateRange[0].startOf("day")) &&
      date.isBefore(dateRange[1].endOf("day"))
    );
  });

  // Stat cards (dùng filtered data)
  const filteredStats = {
    total: filteredCandidates.length,
    new: filteredCandidates.filter((c) => c.status === "new").length,
    interviewing: filteredCandidates.filter((c) => c.status === "scheduled")
      .length,
    passed: filteredCandidates.filter((c) => c.status === "interviewed").length,
    onboarded: filteredCandidates.filter((c) => c.status === "onboarded")
      .length,
  };

  const statCards = [
    { label: "Tổng ứng viên", value: filteredStats.total, color: "#1677ff" },
    { label: "Mới tạo", value: filteredStats.new, color: "#8c8c8c" },
    {
      label: "Đang phỏng vấn",
      value: filteredStats.interviewing,
      color: "#722ed1",
    },
    {
      label: "Đã phỏng vấn đạt",
      value: filteredStats.passed,
      color: "#52c41a",
    },
    { label: "Đã nhận việc", value: filteredStats.onboarded, color: "#13c2c2" },
  ];

  // Biểu đồ theo trạng thái
  const statusData = Object.entries(STATUS_LABELS)
    .map(([key, label]) => ({
      name: label,
      value: filteredCandidates.filter((c) => c.status === key).length,
      color: STATUS_COLORS_HEX[key],
    }))
    .filter((d) => d.value > 0);

  // Biểu đồ theo nguồn
  const sourceData = [
    {
      name: "Facebook",
      value: filteredCandidates.filter((c) => c.source === "facebook").length,
    },
    {
      name: "Website",
      value: filteredCandidates.filter((c) => c.source === "website").length,
    },
    {
      name: "Giới thiệu",
      value: filteredCandidates.filter((c) => c.source === "referral").length,
    },
    {
      name: "Tự đến",
      value: filteredCandidates.filter((c) => c.source === "walk_in").length,
    },
    {
      name: "Khác",
      value: filteredCandidates.filter((c) => c.source === "other").length,
    },
  ].filter((d) => d.value > 0);

  // Biểu đồ theo tháng
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const month = dayjs().subtract(5 - i, "month");
    const label = month.format("MM/YYYY");
    return {
      month: label,
      "Ứng viên": candidates.filter(
        (c) => dayjs(c.created_at).format("MM/YYYY") === label,
      ).length,
      "Nhận việc": candidates.filter(
        (c) =>
          dayjs(c.created_at).format("MM/YYYY") === label &&
          c.status === "onboarded",
      ).length,
    };
  });

  // Funnel
  const funnelData = [
    { name: "Tổng ứng viên", value: filteredCandidates.length },
    {
      name: "Hồ sơ hợp lệ",
      value: filteredCandidates.filter((c) =>
        [
          "valid",
          "contacted",
          "scheduled",
          "interviewed",
          "offered",
          "accepted",
          "onboarded",
        ].includes(c.status),
      ).length,
    },
    {
      name: "Đã phỏng vấn",
      value: filteredCandidates.filter((c) =>
        ["interviewed", "offered", "accepted", "onboarded"].includes(c.status),
      ).length,
    },
    {
      name: "Đã offer",
      value: filteredCandidates.filter((c) =>
        ["offered", "accepted", "onboarded"].includes(c.status),
      ).length,
    },
    {
      name: "Nhận việc",
      value: filteredCandidates.filter((c) => c.status === "onboarded").length,
    },
  ];

  // Biểu đồ theo chi nhánh
  const branchData = [
    ...new Set(filteredCandidates.map((c) => c.branch_name)),
  ].map((branch) => ({
    name: branch,
    "Ứng viên": filteredCandidates.filter((c) => c.branch_name === branch)
      .length,
    "Nhận việc": filteredCandidates.filter(
      (c) => c.branch_name === branch && c.status === "onboarded",
    ).length,
  }));

  // Lịch PV sắp tới
  const upcomingInterviews = filteredInterviews
    .filter(
      (iv) =>
        iv.status === "scheduled" && dayjs(iv.interview_date).isAfter(dayjs()),
    )
    .sort(
      (a, b) => dayjs(a.interview_date).unix() - dayjs(b.interview_date).unix(),
    )
    .slice(0, 5);

  const interviewColumns = [
    {
      title: "Ngày giờ",
      dataIndex: "interview_date",
      render: (d) => dayjs(d).format("DD/MM/YYYY HH:mm"),
    },
    {
      title: "Ứng viên",
      dataIndex: "candidate_name",
      render: (n) => <strong>{n}</strong>,
    },
    { title: "Vị trí", dataIndex: "position_name" },
    { title: "Người PV", dataIndex: "interviewer" },
  ];

  return (
    <div>
      {/* Header + Date Filter */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <h2 style={{ margin: 0 }}>📊 Dashboard Tuyển dụng</h2>
        <Space>
          <span style={{ color: "#8c8c8c" }}>Khoảng thời gian:</span>
          <RangePicker
            value={dateRange}
            onChange={setDateRange}
            format="DD/MM/YYYY"
            allowClear={false}
            presets={[
              {
                label: "Tháng này",
                value: [dayjs().startOf("month"), dayjs().endOf("month")],
              },
              {
                label: "Tháng trước",
                value: [
                  dayjs().subtract(1, "month").startOf("month"),
                  dayjs().subtract(1, "month").endOf("month"),
                ],
              },
              {
                label: "Quý này",
                value: [dayjs().startOf("quarter"), dayjs().endOf("quarter")],
              },
              {
                label: "6 tháng gần đây",
                value: [dayjs().subtract(6, "month"), dayjs()],
              },
              {
                label: "Năm nay",
                value: [dayjs().startOf("year"), dayjs().endOf("year")],
              },
            ]}
          />
        </Space>
      </div>

      {/* Stat Cards */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        {statCards.map((card, i) => (
          <Col span={4} key={i}>
            <Card size="small" style={{ borderTop: `3px solid ${card.color}` }}>
              <div
                style={{ fontSize: 28, fontWeight: "bold", color: card.color }}
              >
                {card.value}
              </div>
              <div style={{ color: "#8c8c8c", fontSize: 13 }}>{card.label}</div>
            </Card>
          </Col>
        ))}
      </Row>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={16}>
          <Card title="📈 Ứng viên theo tháng">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="Ứng viên"
                  stroke="#1677ff"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="Nhận việc"
                  stroke="#52c41a"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col span={8}>
          <Card title="🔍 Nguồn ứng tuyển">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={sourceData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {sourceData.map((_, i) => (
                    <Cell
                      key={i}
                      fill={
                        ["#1677ff", "#52c41a", "#faad14", "#722ed1", "#8c8c8c"][
                          i % 5
                        ]
                      }
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Row gutter={16} style={{ marginBottom: 24 }}>
        <Col span={12}>
          <Card title="🏢 Ứng viên theo chi nhánh">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={branchData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Ứng viên" fill="#1677ff" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Nhận việc" fill="#52c41a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col span={12}>
          <Card title="🔁 Tỷ lệ chuyển đổi">
            <div style={{ padding: "8px 0" }}>
              {funnelData.map((item, i) => {
                const pct =
                  funnelData[0].value > 0
                    ? Math.round((item.value / funnelData[0].value) * 100)
                    : 0;
                return (
                  <div key={i} style={{ marginBottom: 12 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: 4,
                      }}
                    >
                      <span style={{ fontSize: 13 }}>{item.name}</span>
                      <span
                        style={{ fontWeight: 600, color: FUNNEL_COLORS[i] }}
                      >
                        {item.value} ({pct}%)
                      </span>
                    </div>
                    <div
                      style={{
                        background: "#f0f0f0",
                        borderRadius: 4,
                        overflow: "hidden",
                        height: 20,
                      }}
                    >
                      <div
                        style={{
                          width: `${pct}%`,
                          height: "100%",
                          background: FUNNEL_COLORS[i],
                          borderRadius: 4,
                          transition: "width 0.5s ease",
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col span={12}>
          <Card title="📋 Ứng viên theo trạng thái">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={statusData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={120}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {statusData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col span={12}>
          <Card title="📅 Lịch phỏng vấn sắp tới">
            {upcomingInterviews.length > 0 ? (
              <Table
                columns={interviewColumns}
                dataSource={upcomingInterviews}
                rowKey="id"
                size="small"
                pagination={false}
              />
            ) : (
              <div
                style={{ textAlign: "center", color: "#8c8c8c", padding: 32 }}
              >
                Không có lịch phỏng vấn sắp tới
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
}
