import { useEffect, useState } from "react";
import { Card, Row, Col, Table, Tag, Space } from "antd";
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

const STATUS_COLORS = {
  in_stock: "green",
  in_use: "blue",
  returned: "orange",
  disposed: "red",
};

const CONDITION_COLORS = {
  good: "green",
  fair: "blue",
  poor: "orange",
  broken: "red",
};

export default function ToolReportPage() {
  const [tools, setTools] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [toolRes, transRes, catRes] = await Promise.all([
        api.get("/tools/tools/"),
        api.get("/tools/transactions/"),
        api.get("/tools/categories/"),
      ]);
      setTools(toolRes.data);
      setTransactions(transRes.data);
      setCategories(catRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Stat cards
  const statCards = [
    { label: "Tổng CCDC", value: tools.length, color: "#1677ff" },
    {
      label: "Trong kho",
      value: tools.filter((t) => t.status === "in_stock").length,
      color: "#52c41a",
    },
    {
      label: "Đang sử dụng",
      value: tools.filter((t) => t.status === "in_use").length,
      color: "#1677ff",
    },
    {
      label: "Đã thanh lý",
      value: tools.filter((t) => t.status === "disposed").length,
      color: "#ff4d4f",
    },
  ];

  // Biểu đồ theo trạng thái
  const statusData = [
    {
      name: "Trong kho",
      value: tools.filter((t) => t.status === "in_stock").length,
      color: "#52c41a",
    },
    {
      name: "Đang dùng",
      value: tools.filter((t) => t.status === "in_use").length,
      color: "#1677ff",
    },
    {
      name: "Đã thu hồi",
      value: tools.filter((t) => t.status === "returned").length,
      color: "#fa8c16",
    },
    {
      name: "Thanh lý",
      value: tools.filter((t) => t.status === "disposed").length,
      color: "#ff4d4f",
    },
  ].filter((d) => d.value > 0);

  // Biểu đồ theo tình trạng
  const conditionData = [
    {
      name: "Tốt",
      value: tools.filter((t) => t.condition === "good").length,
      color: "#52c41a",
    },
    {
      name: "Bình thường",
      value: tools.filter((t) => t.condition === "fair").length,
      color: "#1677ff",
    },
    {
      name: "Cần sửa",
      value: tools.filter((t) => t.condition === "poor").length,
      color: "#fa8c16",
    },
    {
      name: "Hỏng",
      value: tools.filter((t) => t.condition === "broken").length,
      color: "#ff4d4f",
    },
  ].filter((d) => d.value > 0);

  // Biểu đồ theo danh mục
  const categoryData = categories
    .map((c) => ({
      name: c.name,
      "Trong kho": tools.filter(
        (t) => t.category === c.id && t.status === "in_stock",
      ).length,
      "Đang dùng": tools.filter(
        (t) => t.category === c.id && t.status === "in_use",
      ).length,
      "Thanh lý": tools.filter(
        (t) => t.category === c.id && t.status === "disposed",
      ).length,
    }))
    .filter((d) => d["Trong kho"] + d["Đang dùng"] + d["Thanh lý"] > 0);

  // Biểu đồ giao dịch theo tháng
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const month = dayjs().subtract(5 - i, "month");
    const label = month.format("MM/YYYY");
    return {
      month: label,
      "Cấp phát": transactions.filter(
        (t) =>
          t.transaction_type === "export" &&
          dayjs(t.date).format("MM/YYYY") === label,
      ).length,
      "Thu hồi": transactions.filter(
        (t) =>
          t.transaction_type === "return" &&
          dayjs(t.date).format("MM/YYYY") === label,
      ).length,
      "Thanh lý": transactions.filter(
        (t) =>
          t.transaction_type === "dispose" &&
          dayjs(t.date).format("MM/YYYY") === label,
      ).length,
    };
  });

  // Danh sách CCDC đang sử dụng
  const inUseTools = tools.filter((t) => t.status === "in_use");

  const inUseColumns = [
    {
      title: "Mã",
      dataIndex: "code",
      render: (c) => <Tag color="blue">{c}</Tag>,
    },
    {
      title: "Tên CCDC",
      dataIndex: "name",
      render: (n) => <strong>{n}</strong>,
    },
    {
      title: "Danh mục",
      dataIndex: "category_name",
      render: (n) => n || "---",
    },
    {
      title: "Tình trạng",
      dataIndex: "condition",
      render: (c, r) => (
        <Tag color={CONDITION_COLORS[c]}>{r.condition_display}</Tag>
      ),
    },
    {
      title: "Đang dùng bởi",
      render: (_, r) =>
        r.current_employee_name
          ? `${r.current_employee_name} (${r.current_employee_code})`
          : r.current_department_name || "---",
    },
  ];

  // Danh sách CCDC cần sửa chữa
  const poorTools = tools.filter(
    (t) => ["poor", "broken"].includes(t.condition) && t.status !== "disposed",
  );

  const poorColumns = [
    {
      title: "Mã",
      dataIndex: "code",
      render: (c) => <Tag color="blue">{c}</Tag>,
    },
    {
      title: "Tên CCDC",
      dataIndex: "name",
      render: (n) => <strong>{n}</strong>,
    },
    {
      title: "Danh mục",
      dataIndex: "category_name",
      render: (n) => n || "---",
    },
    {
      title: "Tình trạng",
      dataIndex: "condition",
      render: (c, r) => (
        <Tag color={CONDITION_COLORS[c]}>{r.condition_display}</Tag>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (s, r) => <Tag color={STATUS_COLORS[s]}>{r.status_display}</Tag>,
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
        <h2 style={{ margin: 0 }}>📊 Báo cáo Công cụ dụng cụ</h2>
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
                style={{ fontSize: 24, fontWeight: "bold", color: card.color }}
              >
                {card.value}
              </div>
              <div style={{ color: "#8c8c8c", fontSize: 13 }}>{card.label}</div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Row 1: Trạng thái + Tình trạng */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={8}>
          <Card title="📋 Theo trạng thái">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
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
        <Col span={8}>
          <Card title="🔧 Theo tình trạng">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={conditionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={3}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {conditionData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col span={8}>
          <Card title="📈 Giao dịch 6 tháng gần đây">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Cấp phát" fill="#1677ff" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Thu hồi" fill="#fa8c16" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Thanh lý" fill="#ff4d4f" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      {/* Row 2: Theo danh mục */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={24}>
          <Card title="🗂️ Theo danh mục">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Trong kho" fill="#52c41a" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Đang dùng" fill="#1677ff" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Thanh lý" fill="#ff4d4f" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      {/* Row 3: Đang sử dụng + Cần sửa */}
      <Row gutter={16}>
        <Col span={14}>
          <Card title={`🔵 CCDC đang sử dụng (${inUseTools.length})`}>
            <Table
              columns={inUseColumns}
              dataSource={inUseTools}
              rowKey="id"
              size="small"
              loading={loading}
              pagination={{ pageSize: 5 }}
            />
          </Card>
        </Col>
        <Col span={10}>
          <Card
            title={`⚠️ CCDC cần sửa chữa (${poorTools.length})`}
            styles={{
              header: {
                background: poorTools.length > 0 ? "#fff7e6" : undefined,
              },
            }}
          >
            <Table
              columns={poorColumns}
              dataSource={poorTools}
              rowKey="id"
              size="small"
              loading={loading}
              pagination={false}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
}
