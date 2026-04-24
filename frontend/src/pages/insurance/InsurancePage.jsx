import { useEffect, useState } from "react";
import {
  Table,
  Tag,
  Card,
  Row,
  Col,
  Alert,
  Button,
  Modal,
  Form,
  Input,
  DatePicker,
  InputNumber,
  Space,
  message,
  Tabs,
  Timeline,
} from "antd";
import {
  SearchOutlined,
  ClearOutlined,
  CheckCircleOutlined,
  PauseCircleOutlined,
  StopOutlined,
  DownloadOutlined,
  SyncOutlined,
} from "@ant-design/icons";
import api from "../../api/axiosConfig";
import dayjs from "dayjs";
import * as XLSX from "xlsx";

const STATUS_COLORS = {
  pending: "orange",
  active: "green",
  paused: "gold",
  stopped: "red",
};

export default function InsurancePage() {
  const [profiles, setProfiles] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(null);

  const [activateModal, setActivateModal] = useState(false);
  const [updateModal, setUpdateModal] = useState(false);
  const [historyModal, setHistoryModal] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState(null);

  const [activateForm] = Form.useForm();
  const [updateForm] = Form.useForm();

  const fetchData = async () => {
    setLoading(true);
    try {
      const [profileRes, statsRes] = await Promise.all([
        api.get("/insurance/profiles/"),
        api.get("/insurance/profiles/statistics/"),
      ]);
      setProfiles(profileRes.data);
      setStats(statsRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredProfiles = profiles.filter((p) => {
    if (
      search &&
      !p.employee_name?.toLowerCase().includes(search.toLowerCase()) &&
      !p.employee_code?.toLowerCase().includes(search.toLowerCase()) &&
      !p.bhxh_number?.toLowerCase().includes(search.toLowerCase())
    )
      return false;
    if (statusFilter && p.status !== statusFilter) return false;
    return true;
  });

  const handleSync = async () => {
    setSyncing(true);
    try {
      const { data } = await api.post("/insurance/profiles/sync/");
      message.success(data.message);
      fetchData();
    } catch {
      message.error("Có lỗi xảy ra!");
    } finally {
      setSyncing(false);
    }
  };

  const handleActivate = async (values) => {
    try {
      await api.post(`/insurance/profiles/${selectedProfile.id}/activate/`, {
        ...values,
        start_date: values.start_date?.format("YYYY-MM-DD"),
        bhyt_expiry: values.bhyt_expiry?.format("YYYY-MM-DD"),
      });
      message.success("Đã báo tăng bảo hiểm thành công!");
      setActivateModal(false);
      fetchData();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleUpdateInfo = async (values) => {
    try {
      await api.post(`/insurance/profiles/${selectedProfile.id}/update_info/`, {
        ...values,
        bhyt_expiry: values.bhyt_expiry?.format("YYYY-MM-DD"),
        effective_date: values.effective_date?.format("YYYY-MM-DD"),
      });
      message.success("Cập nhật thành công!");
      setUpdateModal(false);
      fetchData();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handlePause = async (profile) => {
    try {
      await api.post(`/insurance/profiles/${profile.id}/pause/`);
      message.success("Đã tạm dừng bảo hiểm!");
      fetchData();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleStop = async (profile) => {
    try {
      await api.post(`/insurance/profiles/${profile.id}/stop/`);
      message.success("Đã dừng đóng bảo hiểm!");
      fetchData();
    } catch {
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleExportExcel = () => {
    const data = filteredProfiles.map((p) => ({
      "Mã NV": p.employee_code,
      "Họ tên": p.employee_name,
      "Chức vụ": p.employee_position || "---",
      "Bộ phận": p.employee_department || "---",
      "Chi nhánh": p.employee_branch || "---",
      "Loại HĐ": p.employee_contract_type || "---",
      "Số sổ BHXH": p.bhxh_number || "---",
      "Số thẻ BHYT": p.bhyt_number || "---",
      "Hết hạn BHYT": p.bhyt_expiry
        ? dayjs(p.bhyt_expiry).format("DD/MM/YYYY")
        : "---",
      "Nơi KCB": p.hospital || "---",
      "Ngày bắt đầu đóng": p.start_date
        ? dayjs(p.start_date).format("DD/MM/YYYY")
        : "---",
      "Mức lương đóng BH":
        p.salary_base > 0
          ? Number(p.salary_base).toLocaleString("vi-VN")
          : "---",
      "Trạng thái": p.status_display,
    }));
    const ws = XLSX.utils.json_to_sheet(data);
    ws["!cols"] = Object.keys(data[0] || {}).map(() => ({ wch: 20 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Bảo hiểm");
    XLSX.writeFile(wb, `bao_hiem_${dayjs().format("DDMMYYYY")}.xlsx`);
  };

  const statCards = [
    { label: "Chờ báo tăng", value: stats.pending || 0, color: "#fa8c16" },
    { label: "Đang đóng BH", value: stats.active || 0, color: "#52c41a" },
    { label: "Tạm dừng", value: stats.paused || 0, color: "#faad14" },
    {
      label: "Thẻ BHYT sắp hết hạn",
      value: stats.expiry_warning || 0,
      color: "#ff4d4f",
    },
  ];

  const pendingProfiles = filteredProfiles.filter(
    (p) => p.status === "pending",
  );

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
    {
      title: "Hết hạn BHYT",
      dataIndex: "bhyt_expiry",
      render: (d) => {
        if (!d) return "---";
        const daysLeft = dayjs(d).diff(dayjs(), "day");
        return (
          <span style={{ color: daysLeft <= 30 ? "#ff4d4f" : "inherit" }}>
            {dayjs(d).format("DD/MM/YYYY")}
            {daysLeft <= 30 && ` (còn ${daysLeft} ngày)`}
          </span>
        );
      },
    },
    {
      title: "Mức lương đóng BH",
      dataIndex: "salary_base",
      render: (s) => (s > 0 ? `${Number(s).toLocaleString("vi-VN")} đ` : "---"),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      render: (s, r) => <Tag color={STATUS_COLORS[s]}>{r.status_display}</Tag>,
    },
    {
      title: "Hành động",
      render: (_, record) => (
        <Space>
          {record.status === "pending" && (
            <Button
              size="small"
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={() => {
                setSelectedProfile(record);
                activateForm.resetFields();
                activateForm.setFieldsValue({ start_date: dayjs() });
                setActivateModal(true);
              }}
            >
              Báo tăng BH
            </Button>
          )}
          {record.status === "active" && (
            <>
              <Button
                size="small"
                onClick={() => {
                  setSelectedProfile(record);
                  updateForm.setFieldsValue({
                    ...record,
                    bhyt_expiry: record.bhyt_expiry
                      ? dayjs(record.bhyt_expiry)
                      : null,
                    effective_date: dayjs(),
                  });
                  setUpdateModal(true);
                }}
              >
                Cập nhật
              </Button>
              <Button
                size="small"
                icon={<PauseCircleOutlined />}
                onClick={() => handlePause(record)}
              >
                Tạm dừng
              </Button>
              <Button
                size="small"
                danger
                icon={<StopOutlined />}
                onClick={() => handleStop(record)}
              >
                Dừng
              </Button>
            </>
          )}
          {record.status === "paused" && (
            <Button
              size="small"
              danger
              icon={<StopOutlined />}
              onClick={() => handleStop(record)}
            >
              Dừng
            </Button>
          )}
          <Button
            size="small"
            icon={<SearchOutlined />}
            onClick={() => {
              setSelectedProfile(record);
              setHistoryModal(true);
            }}
          >
            Lịch sử
          </Button>
        </Space>
      ),
    },
  ];

  const historyTabItems = selectedProfile
    ? [
        {
          key: "actions",
          label: "📋 Lịch sử hành động",
          children: (
            <Timeline
              items={(selectedProfile.histories || []).map((h) => ({
                color:
                  h.action === "activated"
                    ? "green"
                    : h.action === "stopped"
                      ? "red"
                      : h.action === "paused"
                        ? "orange"
                        : h.action === "salary_updated"
                          ? "purple"
                          : "blue",
                children: (
                  <div>
                    <div style={{ fontWeight: 600 }}>{h.action_display}</div>
                    <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                      {dayjs(h.created_at).format("DD/MM/YYYY HH:mm")}
                    </div>
                    {h.note && (
                      <div
                        style={{
                          color: "#595959",
                          fontSize: 13,
                          marginTop: 4,
                          background: "#f5f5f5",
                          padding: "4px 8px",
                          borderRadius: 4,
                        }}
                      >
                        {h.note}
                      </div>
                    )}
                  </div>
                ),
              }))}
            />
          ),
        },
        {
          key: "salary",
          label: "💰 Lịch sử mức đóng",
          children: (
            <Table
              size="small"
              pagination={false}
              dataSource={selectedProfile.salary_histories || []}
              rowKey="id"
              columns={[
                {
                  title: "Ngày áp dụng",
                  dataIndex: "effective_date",
                  render: (d) => dayjs(d).format("DD/MM/YYYY"),
                },
                {
                  title: "Mức lương đóng BH",
                  dataIndex: "salary_base",
                  render: (s) => (
                    <strong>{Number(s).toLocaleString("vi-VN")} đ</strong>
                  ),
                },
                {
                  title: "Ghi chú",
                  dataIndex: "note",
                  render: (n) => n || "---",
                },
              ]}
            />
          ),
        },
      ]
    : [];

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
        <h2 style={{ margin: 0 }}>🛡️ Quản lý Bảo hiểm</h2>
        <Space>
          <Button
            icon={<SyncOutlined />}
            loading={syncing}
            onClick={handleSync}
          >
            Đồng bộ từ danh sách NV
          </Button>
          <Button
            icon={<DownloadOutlined />}
            onClick={handleExportExcel}
            disabled={filteredProfiles.length === 0}
          >
            Xuất Excel
          </Button>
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
                {card.value}
              </div>
              <div style={{ color: "#8c8c8c", fontSize: 13 }}>{card.label}</div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* Cảnh báo */}
      {pendingProfiles.length > 0 && (
        <Alert
          message={`🔔 Có ${pendingProfiles.length} nhân viên cần báo tăng bảo hiểm!`}
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      {/* Filter */}
      <Card size="small" style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="Tìm tên, mã NV, số BHXH..."
            prefix={<SearchOutlined />}
            style={{ width: 250 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {[
            { value: "pending", label: "Chờ báo tăng" },
            { value: "active", label: "Đang đóng" },
            { value: "paused", label: "Tạm dừng" },
            { value: "stopped", label: "Đã dừng" },
          ].map((s) => (
            <Tag
              key={s.value}
              color={
                statusFilter === s.value ? STATUS_COLORS[s.value] : "default"
              }
              style={{ cursor: "pointer", padding: "4px 10px" }}
              onClick={() =>
                setStatusFilter(statusFilter === s.value ? null : s.value)
              }
            >
              {s.label}
            </Tag>
          ))}
          <Button
            icon={<ClearOutlined />}
            onClick={() => {
              setSearch("");
              setStatusFilter(null);
            }}
          >
            Xóa filter
          </Button>
        </Space>
      </Card>

      {/* Table */}
      <Card>
        <Table
          columns={columns}
          dataSource={filteredProfiles}
          rowKey="id"
          loading={loading}
          pagination={{ pageSize: 10 }}
        />
      </Card>

      {/* Modal báo tăng BH */}
      <Modal
        title={`🛡️ Báo tăng BH — ${selectedProfile?.employee_name}`}
        open={activateModal}
        onCancel={() => setActivateModal(false)}
        onOk={() => activateForm.submit()}
        okText="Xác nhận báo tăng"
        cancelText="Hủy"
        width={600}
      >
        <Form form={activateForm} layout="vertical" onFinish={handleActivate}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="bhxh_number" label="Số sổ BHXH">
                <Input placeholder="Số sổ BHXH..." />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="bhyt_number" label="Số thẻ BHYT">
                <Input placeholder="Số thẻ BHYT..." />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="bhyt_expiry" label="Ngày hết hạn BHYT">
                <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="start_date"
                label="Ngày bắt đầu đóng BH"
                rules={[{ required: true, message: "Chọn ngày!" }]}
              >
                <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="salary_base" label="Mức lương đóng BH (VNĐ)">
                <InputNumber
                  min={0}
                  style={{ width: "100%" }}
                  formatter={(v) =>
                    `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                  }
                  parser={(v) => v.replace(/,/g, "")}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="hospital" label="Nơi KCB ban đầu">
                <Input placeholder="Tên bệnh viện..." />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="note" label="Ghi chú">
                <Input.TextArea rows={2} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Modal cập nhật BH */}
      <Modal
        title={`📝 Cập nhật BH — ${selectedProfile?.employee_name}`}
        open={updateModal}
        onCancel={() => setUpdateModal(false)}
        onOk={() => updateForm.submit()}
        okText="Cập nhật"
        cancelText="Hủy"
        width={600}
      >
        <Form form={updateForm} layout="vertical" onFinish={handleUpdateInfo}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="bhxh_number" label="Số sổ BHXH">
                <Input placeholder="Số sổ BHXH..." />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="bhyt_number" label="Số thẻ BHYT">
                <Input placeholder="Số thẻ BHYT..." />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="bhyt_expiry" label="Ngày hết hạn BHYT">
                <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="salary_base" label="Mức lương đóng BH (VNĐ)">
                <InputNumber
                  min={0}
                  style={{ width: "100%" }}
                  formatter={(v) =>
                    `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
                  }
                  parser={(v) => v.replace(/,/g, "")}
                />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item
                name="effective_date"
                label="Ngày áp dụng mức lương mới"
              >
                <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="hospital" label="Nơi KCB ban đầu">
                <Input placeholder="Tên bệnh viện..." />
              </Form.Item>
            </Col>
            <Col span={24}>
              <Form.Item name="note" label="Ghi chú">
                <Input.TextArea rows={2} />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Modal>

      {/* Modal lịch sử BH */}
      <Modal
        title={`📜 Lịch sử BH — ${selectedProfile?.employee_name}`}
        open={historyModal}
        onCancel={() => setHistoryModal(false)}
        footer={null}
        width={600}
      >
        {selectedProfile && (
          <div>
            <div
              style={{
                background: "#f0f5ff",
                borderRadius: 8,
                padding: "12px 16px",
                marginBottom: 16,
                display: "flex",
                gap: 24,
                flexWrap: "wrap",
              }}
            >
              <div>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>Số BHXH</div>
                <div style={{ fontWeight: 600 }}>
                  {selectedProfile.bhxh_number || "---"}
                </div>
              </div>
              <div>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                  Số thẻ BHYT
                </div>
                <div style={{ fontWeight: 600 }}>
                  {selectedProfile.bhyt_number || "---"}
                </div>
              </div>
              <div>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                  Mức lương đóng hiện tại
                </div>
                <div style={{ fontWeight: 600, color: "#1677ff" }}>
                  {selectedProfile.salary_base > 0
                    ? `${Number(selectedProfile.salary_base).toLocaleString("vi-VN")} đ`
                    : "---"}
                </div>
              </div>
              <div>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                  Ngày bắt đầu
                </div>
                <div style={{ fontWeight: 600 }}>
                  {selectedProfile.start_date
                    ? dayjs(selectedProfile.start_date).format("DD/MM/YYYY")
                    : "---"}
                </div>
              </div>
            </div>
            <Tabs items={historyTabItems} />
          </div>
        )}
      </Modal>
    </div>
  );
}
