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
import ImportEmployeeModal from "../../components/employees/ImportEmployeeModal";

const STATUS_COLORS = {
  active: "green",
  resigned: "red",
  terminated: "volcano",
};

export default function EmployeeListPage() {
  const [employees, setEmployees] = useState([]);
  const [branches, setBranches] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [positions, setPositions] = useState([]);
  const [contractTypes, setContractTypes] = useState([]);
  const [workGroups, setWorkGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({});
  const [importOpen, setImportOpen] = useState(false);
  const [filters, setFilters] = useState({
    search: "",
    branch: null,
    department: null,
    position: null,
    status: null,
  });
  const navigate = useNavigate();

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.search) params.search = filters.search;
      const { data } = await api.get("/employees/", { params });
      setEmployees(data);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    const { data } = await api.get("/employees/statistics/");
    setStats(data);
  };

  const fetchMasterData = async () => {
    const [branchRes, deptRes, posRes, contractRes, workRes] =
      await Promise.all([
        api.get("/master/branches/"),
        api.get("/master/departments/"),
        api.get("/master/positions/"),
        api.get("/master/contract-types/"),
        api.get("/master/work-groups/"),
      ]);
    setBranches(branchRes.data);
    setDepartments(deptRes.data);
    setPositions(posRes.data);
    setContractTypes(contractRes.data);
    setWorkGroups(workRes.data);
  };

  useEffect(() => {
    fetchEmployees();
    fetchStats();
    fetchMasterData();
  }, [filters.search]);

  const filteredEmployees = employees.filter((e) => {
    if (filters.branch && e.branch !== filters.branch) return false;
    if (filters.department && e.department !== filters.department) return false;
    if (filters.position && e.position !== filters.position) return false;
    if (filters.status && e.status !== filters.status) return false;
    return true;
  });

  const statCards = [
    { label: "Tổng nhân viên", value: stats.total || 0, color: "#1677ff" },
    { label: "Đang làm việc", value: stats.active || 0, color: "#52c41a" },
    { label: "Đã nghỉ việc", value: stats.resigned || 0, color: "#ff4d4f" },
    { label: "Cho thôi việc", value: stats.terminated || 0, color: "#8c8c8c" },
  ];

  const columns = [
    {
      title: "Mã NV",
      dataIndex: "employee_code",
      width: 120,
      render: (code) => <Tag color="blue">{code}</Tag>,
    },
    {
      title: "Họ tên",
      dataIndex: "full_name",
      render: (n) => <strong>{n}</strong>,
    },
    { title: "Số điện thoại", dataIndex: "phone" },
    { title: "Chức vụ", dataIndex: "position_name" },
    { title: "Bộ phận/Ngành hàng", dataIndex: "department_name" },
    { title: "Nơi làm việc", dataIndex: "branch_name" },
    { title: "Loại HĐ", dataIndex: "contract_type_name" },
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
          onClick={() => navigate(`/employees/${record.id}`)}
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

      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 16,
        }}
      >
        <h2>Danh sách Nhân viên</h2>
        <Space>
          <Button icon={<UploadOutlined />} onClick={() => setImportOpen(true)}>
            Import Excel
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate("/employees/new")}
          >
            Thêm nhân viên
          </Button>
        </Space>
      </div>

      {/* Filter Bar */}
      <Card size="small" style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="Tìm tên, SĐT, CCCD..."
            prefix={<SearchOutlined />}
            value={filters.search}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, search: e.target.value }))
            }
            style={{ width: 220 }}
          />
          <Select
            placeholder="Nơi làm việc"
            allowClear
            style={{ width: 160 }}
            value={filters.branch}
            onChange={(v) => setFilters((prev) => ({ ...prev, branch: v }))}
            options={branches.map((b) => ({ value: b.id, label: b.name }))}
          />
          <Select
            placeholder="Bộ phận/Ngành hàng"
            allowClear
            style={{ width: 180 }}
            value={filters.department}
            onChange={(v) => setFilters((prev) => ({ ...prev, department: v }))}
            options={departments.map((d) => ({ value: d.id, label: d.name }))}
          />
          <Select
            placeholder="Chức vụ"
            allowClear
            style={{ width: 160 }}
            value={filters.position}
            onChange={(v) => setFilters((prev) => ({ ...prev, position: v }))}
            options={positions.map((p) => ({ value: p.id, label: p.name }))}
          />
          <Select
            placeholder="Trạng thái"
            allowClear
            style={{ width: 160 }}
            value={filters.status}
            onChange={(v) => setFilters((prev) => ({ ...prev, status: v }))}
            options={[
              { value: "active", label: "Đang làm việc" },
              { value: "resigned", label: "Đã nghỉ việc" },
              { value: "terminated", label: "Cho thôi việc" },
            ]}
          />
          <Button
            icon={<ClearOutlined />}
            onClick={() =>
              setFilters({
                search: "",
                branch: null,
                department: null,
                position: null,
                status: null,
              })
            }
          >
            Xóa filter
          </Button>
        </Space>
      </Card>

      {/* Table */}
      <Table
        columns={columns}
        dataSource={filteredEmployees}
        loading={loading}
        rowKey="id"
        pagination={{ pageSize: 10 }}
      />

      {/* Import Modal */}
      <ImportEmployeeModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onSuccess={() => {
          setImportOpen(false);
          fetchEmployees();
          fetchStats();
        }}
        branches={branches}
        departments={departments}
        positions={positions}
        contractTypes={contractTypes}
        workGroups={workGroups}
      />
    </div>
  );
}
