import { useState } from "react";
import { Layout, Menu, Dropdown } from "antd";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../store/authSlice";
import logo from "../../assets/logo.png";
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
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  DownOutlined,
} from "@ant-design/icons";
import "./AdminLayout.css";

const { Sider, Content, Header } = Layout;

function getInitials(name) {
  if (!name) return "?";
  const parts = name.trim().split(" ");
  return parts.length >= 2
    ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
    : name.slice(0, 2).toUpperCase();
}

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const isAdmin = user?.role === "admin";

  const displayName = user?.employee_name || user?.username || "";
  const initials = getInitials(displayName);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  const userDropdownItems = [
    {
      key: "info",
      label: (
        <div style={{ padding: "4px 0" }}>
          <div style={{ fontWeight: 600 }}>{displayName}</div>
          <div style={{ color: "#8c8c8c", fontSize: 12 }}>{user?.role_display}</div>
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
    {
      key: "master_data",
      label: "1. Dữ Liệu Nền",
      icon: <ApartmentOutlined />,
      children: [
        { key: "/branches",       label: "1.1 Chi nhánh",       icon: <BankOutlined /> },
        { key: "/departments",    label: "1.2 Phòng ban",        icon: <ApartmentOutlined /> },
        { key: "/positions",      label: "1.3 Vị trí",           icon: <SolutionOutlined /> },
        { key: "/contract-types", label: "1.4 Loại hợp đồng",    icon: <FileTextOutlined /> },
        { key: "/work-groups",    label: "1.5 Nhóm công việc",   icon: <AppstoreOutlined /> },
        { key: "/holidays",       label: "1.6 Ngày lễ",          icon: <CalendarOutlined /> },
      ],
    },
    {
      key: "recruitment",
      label: "2. Tuyển dụng",
      icon: <TeamOutlined />,
      children: [
        { key: "/candidates",  label: "2.1 Ứng viên",       icon: <SolutionOutlined /> },
        { key: "/interviews",  label: "2.2 Lịch phỏng vấn", icon: <CalendarOutlined /> },
      ],
    },
    {
      key: "employees",
      label: "3. Nhân viên",
      icon: <TeamOutlined />,
      children: [
        { key: "/employees",         label: "3.1 Danh sách",    icon: <UnorderedListOutlined /> },
        { key: "/contract-review",   label: "3.2 Đánh giá HĐ", icon: <ClockCircleOutlined /> },
        { key: "/transfers",         label: "3.3 Điều chuyển",  icon: <SwapOutlined /> },
        { key: "/resignations",      label: "3.4 Nghỉ việc",    icon: <LogoutOutlined /> },
        { key: "/insurance",         label: "3.5 Bảo hiểm",     icon: <SafetyOutlined /> },
      ],
    },
    {
      key: "supplies",
      label: "4. CCDC/VPP",
      icon: <ShoppingOutlined />,
      children: [
        { key: "/supplies", label: "4.1 Văn phòng phẩm",    icon: <UnorderedListOutlined /> },
        { key: "/tools",    label: "4.2 Công cụ dụng cụ",   icon: <ToolOutlined /> },
      ],
    },
    {
      key: "reports",
      label: "5. Báo cáo",
      icon: <BarChartOutlined />,
      children: [
        { key: "/recruitment-dashboard", label: "5.1 Tuyển dụng", icon: <TeamOutlined /> },
        { key: "/employee-dashboard",    label: "5.2 Nhân viên",  icon: <TeamOutlined /> },
        { key: "/supply-report",         label: "5.3 Báo cáo VPP",  icon: <ShoppingOutlined /> },
        { key: "/tool-report",           label: "5.4 Báo cáo CCDC", icon: <ToolOutlined /> },
      ],
    },
    ...(isAdmin
      ? [{
          key: "system",
          label: "6. Hệ thống",
          icon: <SettingOutlined />,
          children: [
            { key: "/accounts", label: "Tài khoản", icon: <UserOutlined /> },
          ],
        }]
      : []),
  ];

  // Determine which group is open based on current path
  const openKey = menuItems.find((g) =>
    g.children?.some((c) => location.pathname.startsWith(c.key))
  )?.key;

  return (
    <Layout className="admin-layout-root">
      {/* ── Sidebar ── */}
      <Sider
        className="admin-sider"
        collapsed={collapsed}
        width={240}
        collapsedWidth={64}
        trigger={null}
      >
        {/* Logo */}
        <div className={`sider-logo ${collapsed ? "sider-logo-collapsed" : ""}`}>
          <img src={logo} alt="QLNS" />
        </div>

        {/* User profile */}
        <div className={`sider-user ${collapsed ? "sider-user-collapsed" : ""}`}>
          <div className="sider-user-avatar">{initials}</div>
          {!collapsed && (
            <div className="sider-user-info">
              <div className="sider-user-name">{displayName}</div>
              <span className={`sider-user-role ${user?.role === "hr" ? "role-hr" : ""}`}>
                {user?.role_display || "Admin"}
              </span>
            </div>
          )}
        </div>

        {/* Menu */}
        <div className="sider-menu-wrap">
          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[location.pathname]}
            defaultOpenKeys={openKey ? [openKey] : ["master_data"]}
            items={menuItems}
            onClick={({ key }) => navigate(key)}
            inlineCollapsed={collapsed}
          />
        </div>

        {/* Footer: collapse + logout */}
        <div className={`sider-footer ${collapsed ? "sider-footer-collapsed" : ""}`}>
          <button
            className={`sider-footer-btn ${collapsed ? "collapsed-btn" : ""}`}
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? "Mở rộng" : "Thu gọn"}
          >
            {collapsed ? <MenuUnfoldOutlined /> : (
              <>
                <MenuFoldOutlined />
                <span>Thu gọn</span>
              </>
            )}
          </button>
          {!collapsed && (
            <button
              className="sider-footer-btn logout"
              onClick={handleLogout}
            >
              <LogoutOutlined />
              <span>Đăng xuất</span>
            </button>
          )}
          {collapsed && (
            <button
              className="sider-footer-btn logout collapsed-btn"
              onClick={handleLogout}
              title="Đăng xuất"
            >
              <LogoutOutlined />
            </button>
          )}
        </div>
      </Sider>

      {/* ── Main area ── */}
      <Layout
        className={`admin-content-layout ${collapsed ? "sider-narrow" : "sider-wide"}`}
      >
        {/* Header */}
        <Header
          className="admin-header"
          style={{ left: collapsed ? 64 : 240 }}
        >
          <div className="header-logo-area">
            <img src={logo} alt="QLNS" className="header-logo-img" />
            <div className="header-divider" />
            <span className="header-title">Hệ thống Quản lý Nhân sự</span>
          </div>

          <div className="header-right">
            <Dropdown menu={{ items: userDropdownItems }} placement="bottomRight">
              <button className="header-user-btn">
                <div className="header-user-avatar">{initials}</div>
                <span className="header-user-name">{displayName}</span>
                <DownOutlined style={{ fontSize: 10, color: "#999" }} />
              </button>
            </Dropdown>
          </div>
        </Header>

        {/* Page content */}
        <Content className="admin-content">
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
