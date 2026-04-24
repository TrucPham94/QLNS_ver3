import { useState } from "react";
import { Layout, Menu, Dropdown, Avatar } from "antd";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../store/authSlice";
import {
  BankOutlined,
  ApartmentOutlined,
  SolutionOutlined,
  TeamOutlined,
  CalendarOutlined,
  BarChartOutlined,
  FileTextOutlined,
  AppstoreOutlined,
  UnorderedListOutlined,
  LogoutOutlined,
  ClockCircleOutlined,
  UserOutlined,
  SettingOutlined,
  ShoppingOutlined,
  ToolOutlined,
  SafetyOutlined,
  SwapOutlined,
  DollarOutlined,
  ProfileOutlined,
  SnippetsOutlined,
} from "@ant-design/icons";

const { Sider, Content, Header } = Layout;

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const isAdmin = user?.role === "admin";

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const userMenuItems = [
    {
      key: "info",
      label: (
        <div style={{ padding: "4px 0" }}>
          <div style={{ fontWeight: 600 }}>
            {user?.employee_name || user?.username}
          </div>
          <div style={{ color: "#8c8c8c", fontSize: 12 }}>
            {user?.role_display}
          </div>
        </div>
      ),
      disabled: true,
    },
    { type: "divider" },
    {
      key: "logout",
      label: "Đăng xuất",
      icon: <LogoutOutlined />,
      danger: true,
      onClick: handleLogout,
    },
  ];

  const menuItems = [
    // 1. Dữ liệu nền
    {
      key: "master_data",
      label: "1. Dữ Liệu Nền",
      icon: <ApartmentOutlined />,
      children: [
        { key: "/branches", label: "1.1 Chi nhánh", icon: <BankOutlined /> },
        {
          key: "/departments",
          label: "1.2 Phòng ban",
          icon: <ApartmentOutlined />,
        },
        { key: "/positions", label: "1.3 Vị trí", icon: <SolutionOutlined /> },
        {
          key: "/contract-types",
          label: "1.4 Loại hợp đồng",
          icon: <FileTextOutlined />,
        },
        {
          key: "/work-groups",
          label: "1.5 Nhóm công việc",
          icon: <AppstoreOutlined />,
        },
        { key: "/holidays", label: "1.6 Ngày lễ", icon: <CalendarOutlined /> },
      ],
    },

    // 2. Tuyển dụng
    {
      key: "recruitment",
      label: "2. Tuyển dụng",
      icon: <TeamOutlined />,
      children: [
        {
          key: "/candidates",
          label: "2.1 Ứng viên",
          icon: <SolutionOutlined />,
        },
        {
          key: "/interviews",
          label: "2.2 Lịch phỏng vấn",
          icon: <CalendarOutlined />,
        },
      ],
    },

    // 3. Nhân viên
    {
      key: "employees",
      label: "3. Nhân viên",
      icon: <TeamOutlined />,
      children: [
        {
          key: "/employees",
          label: "3.1 Danh sách",
          icon: <UnorderedListOutlined />,
        },
        {
          key: "/contract-review",
          label: "3.2 Đánh giá HĐ",
          icon: <ClockCircleOutlined />,
        },
        {
          key: "/transfers",
          label: "3.3 Điều chuyển",
          icon: <SwapOutlined />,
        },
        {
          key: "/resignations",
          label: "3.4 Nghỉ việc",
          icon: <LogoutOutlined />,
        },
        { key: "/insurance", label: "3.5 Bảo hiểm", icon: <SafetyOutlined /> },
      ],
    },

    // 4. Lương
    {
      key: "salary",
      label: "4. Lương",
      icon: <DollarOutlined />,
      children: [
        { key: "/salary/structures",  label: "4.1 Cơ cấu lương", icon: <ProfileOutlined /> },
        { key: "/salary/assignments", label: "4.2 Gán cơ cấu",   icon: <SnippetsOutlined /> },
        { key: "/salary/payrolls",    label: "4.3 Bảng lương",   icon: <DollarOutlined /> },
      ],
    },

    // 5. CCDC/VPP
    {
      key: "supplies",
      label: "5. CCDC/VPP",
      icon: <ShoppingOutlined />,
      children: [
        {
          key: "/supplies",
          label: "4.1 Văn phòng phẩm",
          icon: <UnorderedListOutlined />,
        },
        { key: "/tools", label: "4.2 Công cụ dụng cụ", icon: <ToolOutlined /> },
      ],
    },

    // 6. Báo cáo
    {
      key: "reports",
      label: "6. Báo cáo",
      icon: <BarChartOutlined />,
      children: [
        {
          key: "/recruitment-dashboard",
          label: "5.1 Tuyển dụng",
          icon: <TeamOutlined />,
        },
        {
          key: "/employee-dashboard",
          label: "5.2 Nhân viên",
          icon: <TeamOutlined />,
        },
        {
          key: "/supply-report",
          label: "5.3 Báo cáo VPP",
          icon: <ShoppingOutlined />,
        },
        {
          key: "/tool-report",
          label: "5.4 Báo cáo CCDC",
          icon: <ToolOutlined />,
        },
      ],
    },

    // 7. Hệ thống (Admin only)
    ...(isAdmin
      ? [
          {
            key: "system",
            label: "7. Hệ thống",
            icon: <SettingOutlined />,
            children: [
              { key: "/accounts", label: "Tài khoản", icon: <UserOutlined /> },
            ],
          },
        ]
      : []),
  ];

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        width={240}
      >
        <div
          style={{
            color: "white",
            textAlign: "center",
            padding: "16px",
            fontWeight: "bold",
            fontSize: 16,
          }}
        >
          {collapsed ? "HRM" : "HRM System"}
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
          defaultOpenKeys={["master_data"]}
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: "#fff",
            padding: "0 24px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
          }}
        >
          <span style={{ fontWeight: "bold", fontSize: 16 }}>
            Hệ thống Quản lý Nhân sự
          </span>
          <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
            <div
              style={{
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "4px 8px",
                borderRadius: 8,
              }}
            >
              <Avatar
                icon={<UserOutlined />}
                style={{ background: "#1677ff" }}
              />
              <span style={{ fontSize: 14, fontWeight: 500 }}>
                {user?.employee_name || user?.username}
              </span>
            </div>
          </Dropdown>
        </Header>
        <Content
          style={{
            margin: 24,
            padding: 24,
            background: "#fff",
            borderRadius: 8,
          }}
        >
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
