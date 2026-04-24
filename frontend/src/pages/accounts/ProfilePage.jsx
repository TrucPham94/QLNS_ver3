import { useEffect, useState } from "react";
import { Card, Row, Col, Tag, Descriptions, Timeline, Tabs, Badge } from "antd";
import { useSelector } from "react-redux";
import api from "../../api/axiosConfig";
import dayjs from "dayjs";

const ACHIEVEMENT_TYPE_COLORS = {
  reward: "gold",
  certificate: "blue",
  promotion: "green",
  bonus: "purple",
  other: "default",
};

export default function ProfilePage() {
  const { user } = useSelector((state) => state.auth);
  const [employee, setEmployee] = useState(null);
  const [contractHistories, setContractHistories] = useState([]);
  const [transferHistories, setTransferHistories] = useState([]);
  const [achievements, setAchievements] = useState([]);
  const [disciplines, setDisciplines] = useState([]);

  const fetchEmployee = async () => {
    if (!user?.employee_id) return;
    const { data } = await api.get(`/employees/${user.employee_id}/`);
    setEmployee(data);
  };

  const fetchContractHistories = async () => {
    if (!user?.employee_id) return;
    const { data } = await api.get(`/contract-histories/?employee=${user.employee_id}`);
    setContractHistories(data);
  };

  const fetchTransferHistories = async () => {
    if (!user?.employee_id) return;
    const { data } = await api.get(`/transfer-histories/?employee=${user.employee_id}`);
    setTransferHistories(data);
  };

  const fetchAchievements = async () => {
    if (!user?.employee_id) return;
    const { data } = await api.get(`/achievements/?employee=${user.employee_id}`);
    setAchievements(data);
  };

  const fetchDisciplines = async () => {
    if (!user?.employee_id) return;
    const { data } = await api.get(`/disciplines/?employee=${user.employee_id}`);
    setDisciplines(data);
  };

  useEffect(() => {
    fetchEmployee();
    fetchContractHistories();
    fetchTransferHistories();
    fetchAchievements();
    fetchDisciplines();
  }, []);

  if (!employee)
    return (
      <div style={{ textAlign: "center", padding: 48, color: "#8c8c8c" }}>
        Không có thông tin nhân viên
      </div>
    );

  const tabItems = [
    {
      key: "personal",
      label: "👤 Cá nhân",
      children: (
        <Row gutter={24}>
          <Col span={16}>
            <Descriptions column={2} bordered size="small" style={{ marginBottom: 24 }}>
              <Descriptions.Item label="Họ tên">{employee.full_name}</Descriptions.Item>
              <Descriptions.Item label="Giới tính">{employee.gender_display}</Descriptions.Item>
              <Descriptions.Item label="Ngày sinh">
                {employee.birth_date ? dayjs(employee.birth_date).format("DD/MM/YYYY") : "---"}
              </Descriptions.Item>
              <Descriptions.Item label="Quê quán">{employee.hometown}</Descriptions.Item>
              <Descriptions.Item label="Dân tộc">{employee.ethnicity}</Descriptions.Item>
              <Descriptions.Item label="Quốc tịch">{employee.nationality}</Descriptions.Item>
              <Descriptions.Item label="Tình trạng HN">{employee.marital_status_display}</Descriptions.Item>
              <Descriptions.Item label="Trình độ">{employee.education_display}</Descriptions.Item>
              <Descriptions.Item label="CCCD">{employee.cccd}</Descriptions.Item>
              <Descriptions.Item label="Ngày cấp">
                {employee.id_issue_date ? dayjs(employee.id_issue_date).format("DD/MM/YYYY") : "---"}
              </Descriptions.Item>
              <Descriptions.Item label="Nơi cấp" span={2}>{employee.id_issue_place}</Descriptions.Item>
              <Descriptions.Item label="Địa chỉ thường trú" span={2}>{employee.permanent_address}</Descriptions.Item>
              <Descriptions.Item label="Nơi ở hiện tại" span={2}>{employee.current_address || "---"}</Descriptions.Item>
              <Descriptions.Item label="Số điện thoại">{employee.phone}</Descriptions.Item>
              <Descriptions.Item label="Email">{employee.email}</Descriptions.Item>
            </Descriptions>
          </Col>
          <Col span={8}>
            <Card title="📞 Người thân khẩn cấp" size="small" style={{ marginBottom: 16 }}>
              {employee.relative1_name ? (
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontWeight: 600 }}>{employee.relative1_name}</div>
                  <div style={{ color: "#8c8c8c", fontSize: 12 }}>{employee.relative1_relation_display}</div>
                  <div>{employee.relative1_phone}</div>
                </div>
              ) : (
                <div style={{ color: "#8c8c8c" }}>Chưa có thông tin</div>
              )}
              {employee.relative2_name && (
                <div>
                  <div style={{ fontWeight: 600 }}>{employee.relative2_name}</div>
                  <div style={{ color: "#8c8c8c", fontSize: 12 }}>{employee.relative2_relation_display}</div>
                  <div>{employee.relative2_phone}</div>
                </div>
              )}
            </Card>
            <Card title="🔐 Tài khoản" size="small">
              <div style={{ marginBottom: 8 }}>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>Tên đăng nhập</div>
                <div style={{ fontWeight: 600 }}>{user?.username}</div>
              </div>
              <div>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>Vai trò</div>
                <Tag color="blue">{user?.role_display}</Tag>
              </div>
            </Card>
          </Col>
        </Row>
      ),
    },
    {
      key: "work",
      label: "💼 Công việc",
      children: (
        <Descriptions column={2} bordered size="small">
          <Descriptions.Item label="Mã nhân viên">{employee.employee_code}</Descriptions.Item>
          <Descriptions.Item label="Ngày bắt đầu">
            {employee.start_date ? dayjs(employee.start_date).format("DD/MM/YYYY") : "---"}
          </Descriptions.Item>
          <Descriptions.Item label="Chức vụ">{employee.position_name}</Descriptions.Item>
          <Descriptions.Item label="Bộ phận">{employee.department_name}</Descriptions.Item>
          <Descriptions.Item label="Chi nhánh">{employee.branch_name}</Descriptions.Item>
          <Descriptions.Item label="Loại hợp đồng">{employee.contract_type_name}</Descriptions.Item>
          <Descriptions.Item label="Nhóm công việc">{employee.work_group_name || "---"}</Descriptions.Item>
          <Descriptions.Item label="Đội bán hàng">{employee.sales_team || "---"}</Descriptions.Item>
        </Descriptions>
      ),
    },
    {
      key: "contracts",
      label: (
        <span>
          📜 Lịch sử HĐ
          {contractHistories.length > 0 && (
            <Badge count={contractHistories.length} style={{ marginLeft: 8, background: "#722ed1" }} />
          )}
        </span>
      ),
      children: contractHistories.length > 0 ? (
        <Timeline
          items={contractHistories.map((h) => ({
            color: h.result === "renewed" ? "green" : "red",
            children: (
              <div>
                <div style={{ fontWeight: 600 }}>
                  {h.old_contract_type_name} → {h.result === "renewed" ? h.new_contract_type_name : "Nghỉ việc"}
                </div>
                <div style={{ color: "#8c8c8c", fontSize: 12 }}>
                  {h.result_display} • {dayjs(h.created_at).format("DD/MM/YYYY HH:mm")}
                </div>
                {h.note && (
                  <div style={{ color: "#595959", fontSize: 13, marginTop: 4 }}>{h.note}</div>
                )}
              </div>
            ),
          }))}
        />
      ) : (
        <div style={{ textAlign: "center", color: "#8c8c8c", padding: 32 }}>
          Chưa có lịch sử thay đổi hợp đồng
        </div>
      ),
    },
    {
      key: "transfers",
      label: (
        <span>
          🔄 Điều chuyển
          {transferHistories.length > 0 && (
            <Badge count={transferHistories.length} style={{ marginLeft: 8, background: "#1677ff" }} />
          )}
        </span>
      ),
      children: transferHistories.length > 0 ? (
        <Timeline
          items={transferHistories.map((t) => ({
            color: "blue",
            children: (
              <div>
                <div style={{ fontWeight: 600 }}>
                  {t.old_position_name || "---"} → {t.new_position_name || "---"}
                </div>
                <div style={{ color: "#8c8c8c", fontSize: 12, marginTop: 2 }}>
                  {t.old_branch_name} / {t.old_department_name} → {t.new_branch_name} / {t.new_department_name}
                </div>
                <div style={{ color: "#8c8c8c", fontSize: 12, marginTop: 2 }}>
                  Hiệu lực: {dayjs(t.effective_date).format("DD/MM/YYYY")}
                  {t.decision_number && ` • Số QĐ: ${t.decision_number}`}
                </div>
                {t.reason && (
                  <div style={{
                    color: "#595959", fontSize: 13, marginTop: 6,
                    background: "#f0f5ff", padding: "6px 10px", borderRadius: 6,
                  }}>
                    {t.reason}
                  </div>
                )}
              </div>
            ),
          }))}
        />
      ) : (
        <div style={{ textAlign: "center", color: "#8c8c8c", padding: 32 }}>
          Chưa có lịch sử điều chuyển
        </div>
      ),
    },
    {
      key: "achievements",
      label: (
        <span>
          🏆 Thành tích
          {achievements.length > 0 && (
            <Badge count={achievements.length} style={{ marginLeft: 8, background: "#fa8c16" }} />
          )}
        </span>
      ),
      children: achievements.length > 0 ? (
        <Timeline
          items={achievements.map((a) => ({
            color: ACHIEVEMENT_TYPE_COLORS[a.achievement_type] || "gray",
            children: (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Tag color={ACHIEVEMENT_TYPE_COLORS[a.achievement_type]}>
                    {a.achievement_type_display}
                  </Tag>
                  <span style={{ fontWeight: 600 }}>{a.title}</span>
                </div>
                <div style={{ color: "#8c8c8c", fontSize: 12, marginTop: 4 }}>
                  {dayjs(a.date).format("DD/MM/YYYY")}
                  {a.issued_by && ` • ${a.issued_by}`}
                </div>
                {a.description && (
                  <div style={{
                    color: "#595959", fontSize: 13, marginTop: 6,
                    background: "#fffbe6", padding: "6px 10px", borderRadius: 6,
                  }}>
                    {a.description}
                  </div>
                )}
              </div>
            ),
          }))}
        />
      ) : (
        <div style={{ textAlign: "center", color: "#8c8c8c", padding: 32 }}>
          Chưa có thành tích nào được ghi nhận
        </div>
      ),
    },
    {
      key: "disciplines",
      label: (
        <span>
          ⚠️ Kỷ luật
          {disciplines.length > 0 && (
            <Badge count={disciplines.length} style={{ marginLeft: 8, background: "#ff4d4f" }} />
          )}
        </span>
      ),
      children: disciplines.length > 0 ? (
        <Timeline
          items={disciplines.map((d) => ({
            color: "red",
            children: (
              <div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Tag color="red">{d.violation_type_display}</Tag>
                  <span style={{ fontWeight: 600 }}>{d.title}</span>
                </div>
                <div style={{ color: "#8c8c8c", fontSize: 12, marginTop: 4 }}>
                  {dayjs(d.date).format("DD/MM/YYYY")}
                  {d.issued_by && ` • ${d.issued_by}`}
                </div>
                <div style={{ marginTop: 6 }}>
                  <Tag color={{
                    warning_verbal: "default",
                    warning_written: "orange",
                    salary_deduction: "volcano",
                    suspension: "red",
                    termination: "magenta",
                  }[d.penalty]}>
                    Xử lý: {d.penalty_display}
                  </Tag>
                </div>
                {d.description && (
                  <div style={{
                    color: "#595959", fontSize: 13, marginTop: 6,
                    background: "#fff1f0", padding: "6px 10px", borderRadius: 6,
                  }}>
                    {d.description}
                  </div>
                )}
              </div>
            ),
          }))}
        />
      ) : (
        <div style={{ textAlign: "center", color: "#8c8c8c", padding: 32 }}>
          Không có vi phạm / kỷ luật nào được ghi nhận
        </div>
      ),
    },
  ];

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
        <div style={{
          width: 56, height: 56, borderRadius: "50%",
          background: "linear-gradient(135deg, #1677ff, #722ed1)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 22, color: "white", fontWeight: 700,
        }}>
          {employee.full_name?.charAt(0)}
        </div>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h2 style={{ margin: 0 }}>{employee.full_name}</h2>
            <Tag color="blue">{employee.employee_code}</Tag>
          </div>
          <div style={{ marginTop: 4, color: "#8c8c8c", fontSize: 13 }}>
            {employee.position_name} • {employee.department_name} • {employee.branch_name}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Card bodyStyle={{ padding: "0 24px 24px" }}>
        <Tabs items={tabItems} defaultActiveKey="personal" />
      </Card>
    </div>
  );
}
