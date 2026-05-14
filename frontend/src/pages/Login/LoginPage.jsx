import { useState, useEffect } from "react";
import { Form, Input, Button, Checkbox, message } from "antd";
import { UserOutlined, LockOutlined, TeamOutlined, FileProtectOutlined, BarChartOutlined } from "@ant-design/icons";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { login } from "../../store/authSlice";
import logo from "../../assets/logo.png";
import "./LoginPage.css";

const features = [
  { icon: <TeamOutlined />, text: "Quản lý thông tin nhân viên toàn diện" },
  { icon: <FileProtectOutlined />, text: "Theo dõi hợp đồng & bảo hiểm linh hoạt" },
  { icon: <BarChartOutlined />, text: "Thống kê & báo cáo nhân sự chi tiết" },
];

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);
  const [form] = Form.useForm();
  const [rememberMe, setRememberMe] = useState(false);

  // Ẩn body scrollbar khi ở trang login
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const onFinish = async (values) => {
    const result = await dispatch(login(values));
    if (login.fulfilled.match(result)) {
      message.success("Đăng nhập thành công!");
      const role = result.payload.user.role;
      if (role === "employee") {
        navigate("/employee/profile");
      } else {
        navigate("/");
      }
    }
  };

  return (
    <div className="login-root">
      {/* ── Hero / Left panel ── */}
      <div className="login-hero">
        <div className="login-blob login-blob-1" />
        <div className="login-blob login-blob-2" />
        <div className="login-blob login-blob-3" />

        <div className="login-logo-box">
          <img src={logo} alt="Logo" />
        </div>

        <h1 className="login-hero-title">
          Hệ Thống Quản Lý<br />Nhân Sự
        </h1>
        <p className="login-hero-sub">HUMAN RESOURCE MANAGEMENT SYSTEM</p>

        <div className="login-features">
          {features.map((f, i) => (
            <div key={i} className="login-feature-card">
              <div className="login-feature-icon">{f.icon}</div>
              <span className="login-feature-text">{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Form / Right panel ── */}
      <div className="login-form-panel">
        <div className="login-form-inner">
          <h2 className="login-form-heading">Đăng nhập</h2>
          <p className="login-form-sub">Chào mừng trở lại! Vui lòng nhập thông tin.</p>

          <Form form={form} layout="vertical" onFinish={onFinish}>
            <Form.Item
              name="username"
              label={<span className="login-label">Tên đăng nhập</span>}
              rules={[{ required: true, message: "Nhập tên đăng nhập!" }]}
            >
              <Input
                className="login-input"
                prefix={<UserOutlined style={{ color: "#bfbfbf" }} />}
                placeholder="Nhập tên đăng nhập"
                size="large"
              />
            </Form.Item>

            <Form.Item
              name="password"
              label={<span className="login-label">Mật khẩu</span>}
              rules={[{ required: true, message: "Nhập mật khẩu!" }]}
            >
              <Input.Password
                className="login-input"
                prefix={<LockOutlined style={{ color: "#bfbfbf" }} />}
                placeholder="Nhập mật khẩu"
                size="large"
              />
            </Form.Item>

            <Form.Item style={{ marginBottom: 20 }}>
              <Checkbox
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                style={{ color: "#595959", fontSize: 14 }}
              >
                Ghi nhớ đăng nhập
              </Checkbox>
            </Form.Item>

            {error && <div className="login-error">{error}</div>}

            <Button
              className="login-btn"
              type="primary"
              htmlType="submit"
              loading={loading}
              size="large"
              block
            >
              Đăng nhập
            </Button>
          </Form>

          <div className="login-footer">© 2026 QLNS — Hệ Thống Quản Lý Nhân Sự</div>
        </div>
      </div>
    </div>
  );
}
