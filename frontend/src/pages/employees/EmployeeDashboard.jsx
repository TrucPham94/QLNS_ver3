import { useEffect, useState } from "react";
import { Card, Row, Col, Table, Tag } from "antd";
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

const COLORS = [
  "#1677ff",
  "#52c41a",
  "#faad14",
  "#722ed1",
  "#13c2c2",
  "#eb2f96",
];

export default function EmployeeDashboard() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/employees/");
      setEmployees(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Stats
  const stats = {
    total: employees.length,
    active: employees.filter((e) => e.status === "active").length,
    resigned: employees.filter((e) => e.status === "resigned").length,
    terminated: employees.filter((e) => e.status === "terminated").length,
  };

  const statCards = [
    { label: "Tổng nhân viên", value: stats.total, color: "#1677ff" },
    { label: "Đang làm việc", value: stats.active, color: "#52c41a" },
    { label: "Đã nghỉ việc", value: stats.resigned, color: "#ff4d4f" },
    { label: "Cho thôi việc", value: stats.terminated, color: "#8c8c8c" },
  ];

  // Chỉ lấy NV đang làm để thống kê cơ cấu
  const activeEmployees = employees.filter((e) => e.status === "active");

  const statusData = [
    { name: "Đang làm việc", value: stats.active, color: "#52c41a" },
    { name: "Đã nghỉ việc", value: stats.resigned, color: "#ff4d4f" },
    { name: "Cho thôi việc", value: stats.terminated, color: "#8c8c8c" },
  ].filter((d) => d.value > 0);

  // Biểu đồ theo chi nhánh (NV đang làm)
  const branchData = [
    ...new Set(activeEmployees.map((e) => e.branch_name)),
  ].map((branch) => ({
    name: branch,
    "Nhân viên": activeEmployees.filter((e) => e.branch_name === branch).length,
  }));

  // Biểu đồ theo bộ phận (NV đang làm)
  const deptData = [...new Set(activeEmployees.map((e) => e.department_name))]
    .map((dept) => ({
      name: dept,
      value: activeEmployees.filter((e) => e.department_name === dept).length,
    }))
    .filter((d) => d.value > 0)
    .sort((a, b) => b.value - a.value)
    .slice(0, 8);

  // Biểu đồ biến động 6 tháng
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const month = dayjs().subtract(5 - i, "month");
    const label = month.format("MM/YYYY");
    return {
      month: label,
      "Vào làm": employees.filter(
        (e) => dayjs(e.start_date).format("MM/YYYY") === label,
      ).length,
      "Nghỉ việc": employees.filter(
        (e) =>
          dayjs(e.start_date).format("MM/YYYY") === label &&
          ["resigned", "terminated"].includes(e.status),
      ).length,
    };
  });

  // Loại HĐ (NV đang làm)
  const contractData = [
    ...new Set(activeEmployees.map((e) => e.contract_type_name)),
  ]
    .map((ct) => ({
      name: ct || "Chưa có",
      value: activeEmployees.filter((e) => e.contract_type_name === ct).length,
    }))
    .filter((d) => d.value > 0);

  // Giới tính (NV đang làm)
  const genderData = [
    {
      name: "Nam",
      value: activeEmployees.filter((e) => e.gender === "male").length,
      color: "#1677ff",
    },
    {
      name: "Nữ",
      value: activeEmployees.filter((e) => e.gender === "female").length,
      color: "#ff85c2",
    },
  ].filter((d) => d.value > 0);

  // NV mới nhất
  const recentEmployees = [...employees]
    .sort((a, b) => dayjs(b.created_at).unix() - dayjs(a.created_at).unix())
    .slice(0, 5);

  const recentColumns = [
    {
      title: "Mã NV",
      dataIndex: "employee_code",
      render: (code) => <Tag color="blue">{code}</Tag>,
    },
    {
      title: "Họ tên",
      dataIndex: "full_name",
      render: (n) => <strong>{n}</strong>,
    },
    { title: "Chức vụ", dataIndex: "position_name" },
    { title: "Chi nhánh", dataIndex: "branch_name" },
    {
      title: "Loại HĐ",
      dataIndex: "contract_type_name",
      render: (ct) => <Tag>{ct || "---"}</Tag>,
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (status, record) => {
        const colors = {
          active: "green",
          resigned: "red",
          terminated: "volcano",
        };
        return <Tag color={colors[status]}>{record.status_display}</Tag>;
      },
    },
  ];

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <h2 style={{ margin: 0 }}>📊 Dashboard Nhân viên</h2>
        <span style={{ color: "#8c8c8c", fontSize: 13 }}>
          Cập nhật lúc: {dayjs().format("HH:mm DD/MM/YYYY")}
        </span>
      </div>

      {/* Stat Cards */}
      <Row gutter={16} style={{ marginBottom: 24 }}>
        {statCards.map((card, i) => (
          <Col span={6} key={i}>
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

      {/* Row 1: Line chart + Pie trạng thái */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={16}>
          <Card title="📈 Biến động nhân sự 6 tháng gần đây">
            <ResponsiveContainer width="100%" height={260}>
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="Vào làm"
                  stroke="#1677ff"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="Nghỉ việc"
                  stroke="#ff4d4f"
                  strokeWidth={2}
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col span={8}>
          <Card title="📋 Trạng thái nhân viên">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={statusData}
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
                  {statusData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      {/* Row 2: Bar chi nhánh + Bar bộ phận */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={12}>
          <Card title="🏢 Nhân viên đang làm theo chi nhánh">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={branchData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="Nhân viên" radius={[4, 4, 0, 0]}>
                  {branchData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col span={12}>
          <Card title="🏭 Nhân viên đang làm theo bộ phận">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={deptData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" allowDecimals={false} />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={150}
                  tick={{ fontSize: 12 }}
                />
                <Tooltip />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {deptData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      {/* Row 3: Loại HĐ + Giới tính + NV mới */}
      <Row gutter={16}>
        <Col span={7}>
          <Card title="📄 Cơ cấu loại hợp đồng" style={{ marginBottom: 16 }}>
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={contractData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                >
                  {contractData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>
          <Card title="👥 Cơ cấu giới tính">
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie
                  data={genderData}
                  cx="50%"
                  cy="50%"
                  outerRadius={70}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {genderData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col span={17}>
          <Card title="🆕 Nhân viên mới nhất">
            <Table
              columns={recentColumns}
              dataSource={recentEmployees}
              rowKey="id"
              size="small"
              pagination={false}
              loading={loading}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
