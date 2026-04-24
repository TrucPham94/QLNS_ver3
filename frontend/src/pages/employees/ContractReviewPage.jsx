import { useEffect, useState, useMemo } from "react";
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
  Select,
  DatePicker,
  Input,
  Radio,
  message,
  Space,
} from "antd";
import { DownloadOutlined, ClearOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import api from "../../api/axiosConfig";
import dayjs from "dayjs";
import * as XLSX from "xlsx";

export default function ContractReviewPage() {
  const [employees, setEmployees] = useState([]);
  const [contractTypes, setContractTypes] = useState([]);
  const [holidays, setHolidays] = useState([]);
  const [branches, setBranches] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [filters, setFilters] = useState({
    branch: null,
    department: null,
    contract_type: null,
  });
  const [form] = Form.useForm();
  const navigate = useNavigate();

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const { data } = await api.get("/employees/");
      setEmployees(
        data.filter((e) => e.status === "active" && e.contract_type),
      );
    } finally {
      setLoading(false);
    }
  };

  const fetchMasterData = async () => {
    const [contractRes, holidayRes, branchRes, deptRes] = await Promise.all([
      api.get("/master/contract-types/"),
      api.get("/master/holidays/"),
      api.get("/master/branches/"),
      api.get("/master/departments/"),
    ]);
    setContractTypes(contractRes.data);
    setHolidays(holidayRes.data);
    setBranches(branchRes.data);
    setDepartments(deptRes.data);
  };

  useEffect(() => {
    fetchEmployees();
    fetchMasterData();
  }, []);

  const addWorkingDays = (startDate, days) => {
    let current = dayjs(startDate);
    let count = 0;
    while (count < days) {
      current = current.add(1, "day");
      const isSunday = current.day() === 0;
      const isHoliday = holidays.some((h) => {
        if (h.is_recurring) {
          return (
            dayjs(h.date).date() === current.date() &&
            dayjs(h.date).month() === current.month()
          );
        }
        return (
          dayjs(h.date).format("YYYY-MM-DD") === current.format("YYYY-MM-DD")
        );
      });
      if (!isSunday && !isHoliday) count++;
    }
    return current;
  };

  const allTrackedEmployees = useMemo(() => {
    return employees
      .map((e) => {
        if (!e.start_date || !e.contract_type_review_days) return null;
        const reviewDate = addWorkingDays(
          e.start_date,
          e.contract_type_review_days,
        );
        const daysLeft = reviewDate.diff(dayjs(), "day");
        return { ...e, reviewInfo: { reviewDate, daysLeft } };
      })
      .filter(Boolean);
  }, [employees, holidays]);

  // Lọc departments theo branch đã chọn
  const filteredDepartments = useMemo(() => {
    if (!filters.branch) return departments;
    return departments.filter((d) => d.branch === filters.branch);
  }, [departments, filters.branch]);

  // Lọc employees theo filter
  const filteredEmployees = useMemo(() => {
    return allTrackedEmployees.filter((e) => {
      if (filters.branch && e.branch !== filters.branch) return false;
      if (filters.department && e.department !== filters.department)
        return false;
      if (filters.contract_type && e.contract_type !== filters.contract_type)
        return false;
      return true;
    });
  }, [allTrackedEmployees, filters]);

  const alertEmployees = filteredEmployees.filter(
    (e) => e.reviewInfo.daysLeft <= 15,
  );

  const statCards = [
    {
      label: "Quá hạn đánh giá",
      value: filteredEmployees.filter((e) => e.reviewInfo.daysLeft < 0).length,
      color: "#ff4d4f",
    },
    {
      label: "Cần đánh giá ≤ 15 ngày",
      value: alertEmployees.length,
      color: "#fa8c16",
    },
    {
      label: "Còn 16-30 ngày",
      value: filteredEmployees.filter(
        (e) => e.reviewInfo.daysLeft > 15 && e.reviewInfo.daysLeft <= 30,
      ).length,
      color: "#faad14",
    },
    {
      label: "Trong tháng này",
      value: filteredEmployees.filter(
        (e) =>
          e.reviewInfo.reviewDate.month() === dayjs().month() &&
          e.reviewInfo.reviewDate.year() === dayjs().year(),
      ).length,
      color: "#1677ff",
    },
  ];

  const handleOpenModal = (employee) => {
    setSelectedEmployee(employee);
    form.resetFields();
    form.setFieldsValue({ result: "renewed" });
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    try {
      await api.post("/contract-histories/evaluate/", {
        employee_id: selectedEmployee.id,
        result: values.result,
        new_contract_type_id: values.new_contract_type_id || null,
        new_start_date: values.new_start_date?.format("YYYY-MM-DD"),
        note: values.note || "",
      });
      message.success(
        values.result === "renewed"
          ? "Đã cập nhật hợp đồng mới!"
          : "Đã tạo đơn nghỉ việc tự động!",
      );
      setModalOpen(false);
      await fetchEmployees();
    } catch (err) {
      console.log(err.response?.data);
      message.error("Có lỗi xảy ra!");
    }
  };

  const handleExport = () => {
    const exportData = alertEmployees.map((e) => ({
      "Mã NV": e.employee_code,
      "Họ tên": e.full_name,
      "Chi nhánh": e.branch_name,
      "Bộ phận": e.department_name,
      "Loại HĐ": e.contract_type_name,
      "Ngày bắt đầu": dayjs(e.start_date).format("DD/MM/YYYY"),
      "Ngày đánh giá": e.reviewInfo.reviewDate.format("DD/MM/YYYY"),
      "Còn lại":
        e.reviewInfo.daysLeft < 0
          ? `Quá hạn ${Math.abs(e.reviewInfo.daysLeft)} ngày`
          : `Còn ${e.reviewInfo.daysLeft} ngày`,
    }));
    const ws = XLSX.utils.json_to_sheet(exportData);
    ws["!cols"] = Object.keys(exportData[0] || {}).map(() => ({ wch: 20 }));
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Đánh giá HĐ");
    XLSX.writeFile(
      wb,
      `danh_sach_danh_gia_hd_${dayjs().format("DDMMYYYY")}.xlsx`,
    );
  };

  const getDaysLeftTag = (record) => {
    const { daysLeft } = record.reviewInfo;
    if (daysLeft < 0)
      return <Tag color="red">Quá hạn {Math.abs(daysLeft)} ngày</Tag>;
    if (daysLeft <= 15) return <Tag color="orange">Còn {daysLeft} ngày</Tag>;
    if (daysLeft <= 30) return <Tag color="gold">Còn {daysLeft} ngày</Tag>;
    return <Tag color="green">Còn {daysLeft} ngày</Tag>;
  };

  const columns = [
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
    { title: "Chi nhánh", dataIndex: "branch_name" },
    { title: "Bộ phận", dataIndex: "department_name" },
    { title: "Loại HĐ hiện tại", dataIndex: "contract_type_name" },
    {
      title: "Ngày bắt đầu",
      dataIndex: "start_date",
      render: (d) => dayjs(d).format("DD/MM/YYYY"),
    },
    {
      title: "Ngày đánh giá",
      render: (_, record) => record.reviewInfo.reviewDate.format("DD/MM/YYYY"),
    },
    {
      title: "Còn lại",
      render: (_, record) => getDaysLeftTag(record),
    },
    {
      title: "Hành động",
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            onClick={() => navigate(`/employees/${record.id}`)}
          >
            Hồ sơ
          </Button>
          <Button
            size="small"
            type="primary"
            onClick={() => handleOpenModal(record)}
          >
            Cập nhật HĐ
          </Button>
        </Space>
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
        <h2 style={{ margin: 0 }}>⏰ Quản lý thời gian đánh giá hợp đồng</h2>
        <Button
          icon={<DownloadOutlined />}
          onClick={handleExport}
          disabled={alertEmployees.length === 0}
        >
          Xuất Excel
        </Button>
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

      {/* Filter Bar */}
      <Card size="small" style={{ marginBottom: 16 }}>
        <Space wrap>
          <Select
            placeholder="Chi nhánh"
            allowClear
            style={{ width: 200 }}
            value={filters.branch}
            onChange={(v) =>
              setFilters((prev) => ({ ...prev, branch: v, department: null }))
            }
            options={branches.map((b) => ({ value: b.id, label: b.name }))}
          />
          <Select
            placeholder="Bộ phận"
            allowClear
            style={{ width: 250 }}
            value={filters.department}
            onChange={(v) => setFilters((prev) => ({ ...prev, department: v }))}
            options={filteredDepartments.map((d) => ({
              value: d.id,
              label: `${d.name}${!filters.branch ? ` - ${d.branch_name}` : ""}`,
            }))}
          />
          <Select
            placeholder="Loại hợp đồng"
            allowClear
            style={{ width: 280 }}
            value={filters.contract_type}
            onChange={(v) =>
              setFilters((prev) => ({ ...prev, contract_type: v }))
            }
            options={contractTypes.map((c) => ({ value: c.id, label: c.name }))}
          />
          <Button
            icon={<ClearOutlined />}
            onClick={() =>
              setFilters({
                branch: null,
                department: null,
                contract_type: null,
              })
            }
          >
            Xóa filter
          </Button>
        </Space>
      </Card>

      {/* Cảnh báo */}
      {alertEmployees.length > 0 && (
        <Alert
          message={`🔔 Có ${alertEmployees.length} nhân viên cần đánh giá hợp đồng trong vòng 15 ngày!`}
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      {/* Danh sách */}
      <Card
        title={
          <span style={{ color: "#fa8c16" }}>
            🔔 Cần đánh giá trong 15 ngày ({alertEmployees.length})
          </span>
        }
        styles={{ header: { background: "#fff7e6" } }}
      >
        {alertEmployees.length > 0 ? (
          <Table
            columns={columns}
            dataSource={alertEmployees}
            rowKey="id"
            size="small"
            loading={loading}
            pagination={false}
          />
        ) : (
          <div style={{ textAlign: "center", color: "#8c8c8c", padding: 24 }}>
            ✅ Không có nhân viên nào cần đánh giá trong 15 ngày tới
          </div>
        )}
      </Card>

      {/* Modal cập nhật HĐ */}
      <Modal
        title={`Cập nhật hợp đồng — ${selectedEmployee?.full_name}`}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onOk={() => form.submit()}
        okText="Xác nhận"
        cancelText="Hủy"
        width={500}
      >
        {selectedEmployee && (
          <div
            style={{
              background: "#f5f5f5",
              padding: 12,
              borderRadius: 8,
              marginBottom: 16,
            }}
          >
            <div style={{ color: "#8c8c8c", fontSize: 12 }}>HĐ hiện tại</div>
            <div style={{ fontWeight: 600 }}>
              {selectedEmployee.contract_type_name} — Bắt đầu:{" "}
              {dayjs(selectedEmployee.start_date).format("DD/MM/YYYY")}
            </div>
          </div>
        )}

        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            name="result"
            label="Kết quả đánh giá"
            rules={[{ required: true, message: "Chọn kết quả!" }]}
          >
            <Radio.Group>
              <Radio value="renewed">✅ Gia hạn / Chuyển HĐ</Radio>
              <Radio value="terminated">❌ Không gia hạn (nghỉ việc)</Radio>
            </Radio.Group>
          </Form.Item>

          <Form.Item
            noStyle
            shouldUpdate={(prev, cur) => prev.result !== cur.result}
          >
            {({ getFieldValue }) => (
              <>
                {getFieldValue("result") === "renewed" && (
                  <>
                    <Form.Item
                      name="new_contract_type_id"
                      label="Loại HĐ mới"
                      rules={[{ required: true, message: "Chọn loại HĐ mới!" }]}
                    >
                      <Select
                        placeholder="Chọn loại hợp đồng mới"
                        options={contractTypes.map((c) => ({
                          value: c.id,
                          label: c.name,
                        }))}
                      />
                    </Form.Item>
                    <Form.Item
                      name="new_start_date"
                      label="Ngày bắt đầu mới"
                      rules={[
                        { required: true, message: "Chọn ngày bắt đầu!" },
                      ]}
                    >
                      <DatePicker
                        style={{ width: "100%" }}
                        format="DD/MM/YYYY"
                      />
                    </Form.Item>
                  </>
                )}
                {getFieldValue("result") === "terminated" && (
                  <Form.Item
                    name="new_start_date"
                    label="Ngày nghỉ việc"
                    rules={[{ required: true, message: "Chọn ngày nghỉ!" }]}
                  >
                    <DatePicker style={{ width: "100%" }} format="DD/MM/YYYY" />
                  </Form.Item>
                )}
              </>
            )}
          </Form.Item>

          <Form.Item name="note" label="Ghi chú">
            <Input.TextArea rows={3} placeholder="Ghi chú thêm..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}
