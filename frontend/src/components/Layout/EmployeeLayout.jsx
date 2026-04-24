import { Layout, Dropdown, Avatar, Menu } from "antd";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../store/authSlice";
import {
  UserOutlined,
  LogoutOutlined,
  SafetyOutlined,
} from "@ant-design/icons";

const { Header, Content, Sider } = Layout;

export default function EmployeeLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);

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
    {
      key: "/employee/profile",
      label: "Hồ sơ của tôi",
      icon: <UserOutlined />,
    },
    {
      key: "/employee/insurance",
      label: "Bảo hiểm",
      icon: <SafetyOutlined />,
    },
  ];

  return (
    <Layout style={{ minHeight: "100vh" }}>
      <Sider>
        <div
          style={{
            color: "white",
            textAlign: "center",
            padding: "16px",
            fontWeight: "bold",
            fontSize: 16,
          }}
        >
          HRM System
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[location.pathname]}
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
