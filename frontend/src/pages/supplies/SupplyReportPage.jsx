import { useEffect, useState } from "react";
import { Card, Row, Col, Table, Tag, Select, DatePicker, Space } from "antd";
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

const { RangePicker } = DatePicker;
const COLORS = [
  "#1677ff",
  "#52c41a",
  "#faad14",
  "#722ed1",
  "#13c2c2",
  "#eb2f96",
];

export default function SupplyReportPage() {
  const [categories, setCategories] = useState([]);
  const [imports, setImports] = useState([]);
  const [exports, setExports] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState([
    dayjs().startOf("month"),
    dayjs().endOf("month"),
  ]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [catRes, impRes, expRes] = await Promise.all([
        api.get("/supplies/categories/"),
        api.get("/supplies/imports/"),
        api.get("/supplies/exports/"),
      ]);
      setCategories(catRes.data);
      setImports(impRes.data);
      setExports(expRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Lọc theo date range
  const filteredImports = imports.filter((i) => {
    if (!dateRange?.[0] || !dateRange?.[1]) return true;
    const date = dayjs(i.import_date);
    return (
      date.isAfter(dateRange[0].startOf("day").subtract(1, "day")) &&
      date.isBefore(dateRange[1].endOf("day").add(1, "day"))
    );
  });

  const filteredExports = exports.filter((e) => {
    if (!dateRange?.[0] || !dateRange?.[1]) return true;
    const date = dayjs(e.export_date);
    return (
      date.isAfter(dateRange[0].startOf("day").subtract(1, "day")) &&
      date.isBefore(dateRange[1].endOf("day").add(1, "day"))
    );
  });

  // Stat cards
  const totalImportQty = filteredImports.reduce((s, i) => s + i.quantity, 0);
  const totalImportValue = filteredImports.reduce(
    (s, i) => s + Number(i.total_price),
    0,
  );
  const totalExportQty = filteredExports.reduce((s, i) => s + i.quantity, 0);
  const lowStockCount = categories.filter((c) => c.is_low_stock).length;

  const statCards = [
    {
      label: "Tổng nhập kỳ này",
      value: totalImportQty,
      suffix: "lượt",
      color: "#52c41a",
    },
    {
      label: "Tổng tiền nhập",
      value: totalImportValue.toLocaleString("vi-VN") + " đ",
      color: "#1677ff",
    },
    {
      label: "Tổng cấp phát",
      value: totalExportQty,
      suffix: "lượt",
      color: "#fa8c16",
    },
    {
      label: "Tồn kho thấp",
      value: lowStockCount,
      suffix: "loại",
      color: "#ff4d4f",
    },
  ];

  // Biểu đồ nhập/xuất theo tháng
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const month = dayjs().subtract(5 - i, "month");
    const label = month.format("MM/YYYY");
    return {
      month: label,
      Nhập: imports
        .filter((imp) => dayjs(imp.import_date).format("MM/YYYY") === label)
        .reduce((s, imp) => s + imp.quantity, 0),
      Xuất: exports
        .filter((exp) => dayjs(exp.export_date).format("MM/YYYY") === label)
        .reduce((s, exp) => s + exp.quantity, 0),
    };
  });

  // Top VPP xuất nhiều nhất
  const topExportItems = [...new Set(filteredExports.map((e) => e.item_name))]
    .map((name) => ({
      name,
      value: filteredExports
        .filter((e) => e.item_name === name)
        .reduce((s, e) => s + e.quantity, 0),
    }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);

  // Cấp phát theo bộ phận
  const deptExportData = [
    ...new Set(
      filteredExports
        .filter((e) => e.department_name)
        .map((e) => e.department_name),
    ),
  ]
    .map((dept) => ({
      name: dept,
      value: filteredExports
        .filter((e) => e.department_name === dept)
        .reduce((s, e) => s + e.quantity, 0),
    }))
    .sort((a, b) => b.value - a.value);

  // Tồn kho hiện tại
  const stockData = categories
    .filter((c) => c.is_active)
    .map((c) => ({
      key: c.id,
      code: c.code,
      name: c.name,
      unit: c.unit_display,
      stock: c.stock_quantity ?? 0,
      min_stock: c.min_stock,
      status: (c.stock_quantity ?? 0) <= c.min_stock ? "low" : "normal",
      total_import: imports
        .filter((i) => i.item === c.id)
        .reduce((s, i) => s + i.quantity, 0),
      total_export: exports
        .filter((e) => e.item === c.id)
        .reduce((s, e) => s + e.quantity, 0),
    }))
    .sort((a, b) => (a.status === "low" ? -1 : 1));

  const stockColumns = [
    {
      title: "Mã",
      dataIndex: "code",
      render: (c) => <Tag color="blue">{c}</Tag>,
    },
    {
      title: "Tên VPP",
      dataIndex: "name",
      render: (n) => <strong>{n}</strong>,
    },
    { title: "Đơn vị", dataIndex: "unit" },
    {
      title: "Tồn kho",
      dataIndex: "stock",
      render: (qty, record) => (
        <Tag color={record.status === "low" ? "red" : "green"}>
          {qty} {record.unit}
        </Tag>
      ),
    },
    { title: "Tối thiểu", dataIndex: "min_stock" },
    { title: "Tổng đã nhập", dataIndex: "total_import" },
    { title: "Tổng đã cấp", dataIndex: "total_export" },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (s) =>
        s === "low" ? (
          <Tag color="red">⚠️ Thấp</Tag>
        ) : (
          <Tag color="green">✅ Bình thường</Tag>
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
          alignItems: "center",
          marginBottom: 24,
        }}
      >
        <h2 style={{ margin: 0 }}>📊 Báo cáo Văn phòng phẩm</h2>
        <Space>
          <span style={{ color: "#8c8c8c" }}>Kỳ báo cáo:</span>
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
                label: "6 tháng",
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
          <Col span={6} key={i}>
            <Card size="small" style={{ borderTop: `3px solid ${card.color}` }}>
              <div
                style={{ fontSize: 24, fontWeight: "bold", color: card.color }}
              >
                {card.value} {card.suffix}
              </div>
              <div style={{ color: "#8c8c8c", fontSize: 13 }}>{card.label}</div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Row 1: Line chart + Top xuất */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={14}>
          <Card title="📈 Nhập/Xuất theo tháng (6 tháng gần đây)">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Legend />
                <Bar dataKey="Nhập" fill="#52c41a" radius={[4, 4, 0, 0]} />
                <Bar dataKey="Xuất" fill="#fa8c16" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col span={10}>
          <Card title="🏆 Top 5 VPP cấp phát nhiều nhất">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={topExportItems} layout="vertical">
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
                  {topExportItems.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      {/* Row 2: Cấp phát theo bộ phận + Pie */}
      <Row gutter={16} style={{ marginBottom: 16 }}>
        <Col span={14}>
          <Card title="🏢 Cấp phát theo bộ phận">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={deptExportData} layout="vertical">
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
                  {deptExportData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col span={10}>
          <Card title="📋 Tỷ lệ cấp phát theo VPP">
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={topExportItems}
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  dataKey="value"
                  label={({ name, percent }) =>
                    `${(percent * 100).toFixed(0)}%`
                  }
                  labelLine={false}
                >
                  {topExportItems.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      {/* Bảng tồn kho */}
      <Card title="📦 Tình trạng tồn kho hiện tại">
        <Table
          columns={stockColumns}
          dataSource={stockData}
          rowKey="key"
          loading={loading}
          pagination={{ pageSize: 10 }}
          rowClassName={(record) =>
            record.status === "low" ? "ant-table-row-warning" : ""
          }
        />
      </Card>
    </div>
  );
}
