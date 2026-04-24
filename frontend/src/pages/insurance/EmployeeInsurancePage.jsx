import { useEffect, useState } from "react";
import { Card, Row, Col, Tag, Table, Timeline, Tabs, Alert } from "antd";
import { useSelector } from "react-redux";
import api from "../../api/axiosConfig";
import dayjs from "dayjs";

const STATUS_COLORS = {
  pending: "orange",
  active: "green",
  paused: "gold",
  stopped: "red",
};

export default function EmployeeInsurancePage() {
  const { user } = useSelector((state) => state.auth);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchProfile = async () => {
    if (!user?.employee_id) return;
    setLoading(true);
    try {
      const { data } = await api.get("/insurance/profiles/");
      const myProfile = data.find((p) => p.employee === user.employee_id);
      setProfile(myProfile || null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  if (loading)
    return <div style={{ textAlign: "center", padding: 48 }}>Đang tải...</div>;

  if (!profile)
    return (
      <div style={{ textAlign: "center", padding: 48, color: "#8c8c8c" }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🛡️</div>
        <div style={{ fontSize: 16 }}>Bạn chưa có hồ sơ bảo hiểm</div>
      </div>
    );

  const infoCards = [
    {
      label: "Trạng thái",
      value: (
        <Tag color={STATUS_COLORS[profile.status]}>
          {profile.status_display}
        </Tag>
      ),
    },
    { label: "Số sổ BHXH", value: profile.bhxh_number || "---" },
    { label: "Số thẻ BHYT", value: profile.bhyt_number || "---" },
    { label: "Nơi KCB ban đầu", value: profile.hospital || "---" },
    {
      label: "Ngày hết hạn BHYT",
      value: profile.bhyt_expiry ? (
        <span
          style={{
            color:
              dayjs(profile.bhyt_expiry).diff(dayjs(), "day") <= 30
                ? "#ff4d4f"
                : "inherit",
          }}
        >
          {dayjs(profile.bhyt_expiry).format("DD/MM/YYYY")}
          {dayjs(profile.bhyt_expiry).diff(dayjs(), "day") <= 30 &&
            ` (còn ${dayjs(profile.bhyt_expiry).diff(dayjs(), "day")} ngày)`}
        </span>
      ) : (
        "---"
      ),
    },
    {
      label: "Ngày bắt đầu đóng BH",
      value: profile.start_date
        ? dayjs(profile.start_date).format("DD/MM/YYYY")
        : "---",
    },
    {
      label: "Mức lương đóng BH hiện tại",
      value:
        profile.salary_base > 0 ? (
          <strong style={{ color: "#1677ff" }}>
            {Number(profile.salary_base).toLocaleString("vi-VN")} đ
          </strong>
        ) : (
          "---"
        ),
    },
  ];

  const bhytDaysLeft = profile.bhyt_expiry
    ? dayjs(profile.bhyt_expiry).diff(dayjs(), "day")
    : null;

  const tabItems = [
    {
      key: "info",
      label: "📋 Thông tin BH",
      children: (
        <Row gutter={[16, 16]}>
          {infoCards.map((item, i) => (
            <Col span={12} key={i}>
              <div
                style={{
                  background: "#fafafa",
                  borderRadius: 8,
                  padding: "12px 16px",
                }}
              >
                <div
                  style={{ color: "#8c8c8c", fontSize: 12, marginBottom: 4 }}
                >
                  {item.label}
                </div>
                <div style={{ fontWeight: 600, fontSize: 14 }}>
                  {item.value}
                </div>
              </div>
            </Col>
          ))}
        </Row>
      ),
    },
    {
      key: "salary_history",
      label: "💰 Lịch sử mức đóng",
      children: (
        <Table
          size="small"
          pagination={false}
          dataSource={profile.salary_histories || []}
          rowKey="id"
          locale={{ emptyText: "Chưa có lịch sử mức đóng" }}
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
                <strong style={{ color: "#1677ff" }}>
                  {Number(s).toLocaleString("vi-VN")} đ
                </strong>
              ),
            },
            { title: "Ghi chú", dataIndex: "note", render: (n) => n || "---" },
          ]}
        />
      ),
    },
    {
      key: "history",
      label: "📜 Lịch sử hành động",
      children: (
        <Timeline
          items={(profile.histories || []).map((h) => ({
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
  ];

  return (
    <div>
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          marginBottom: 24,
        }}
      >
        <div
          style={{
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: "linear-gradient(135deg, #52c41a, #1677ff)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 24,
          }}
        >
          🛡️
        </div>
        <div>
          <h2 style={{ margin: 0 }}>Bảo hiểm của tôi</h2>
          <div style={{ marginTop: 4 }}>
            <Tag color={STATUS_COLORS[profile.status]}>
              {profile.status_display}
            </Tag>
          </div>
        </div>
      </div>

      {/* Cảnh báo BHYT sắp hết hạn */}
      {bhytDaysLeft !== null && bhytDaysLeft <= 30 && (
        <Alert
          message={`⚠️ Thẻ BHYT của bạn sắp hết hạn vào ${dayjs(profile.bhyt_expiry).format("DD/MM/YYYY")} (còn ${bhytDaysLeft} ngày). Vui lòng liên hệ HR để gia hạn!`}
          type="warning"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}

      {/* Thông tin nhanh */}
      <Row gutter={12} style={{ marginBottom: 16 }}>
        {[
          {
            label: "Số BHXH",
            value: profile.bhxh_number || "---",
            color: "#f0f5ff",
            border: "#adc6ff",
          },
          {
            label: "Số thẻ BHYT",
            value: profile.bhyt_number || "---",
            color: "#f6ffed",
            border: "#b7eb8f",
          },
          {
            label: "Mức đóng hiện tại",
            value:
              profile.salary_base > 0
                ? `${Number(profile.salary_base).toLocaleString("vi-VN")} đ`
                : "---",
            color: "#fff7e6",
            border: "#ffd591",
          },
          {
            label: "Đóng từ ngày",
            value: profile.start_date
              ? dayjs(profile.start_date).format("DD/MM/YYYY")
              : "---",
            color: "#f9f0ff",
            border: "#d3adf7",
          },
        ].map((item, i) => (
          <Col span={6} key={i}>
            <div
              style={{
                background: item.color,
                border: `1px solid ${item.border}`,
                borderRadius: 8,
                padding: "10px 14px",
              }}
            >
              <div style={{ color: "#8c8c8c", fontSize: 11 }}>{item.label}</div>
              <div style={{ fontWeight: 600, fontSize: 14, marginTop: 2 }}>
                {item.value}
              </div>
            </div>
          </Col>
        ))}
      </Row>

      {/* Tabs chi tiết */}
      <Card>
        <Tabs items={tabItems} defaultActiveKey="info" />
      </Card>
    </div>
  );
}
