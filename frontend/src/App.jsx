import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useSelector } from "react-redux";
import AdminLayout from "./components/Layout/AdminLayout";
import EmployeeLayout from "./components/Layout/EmployeeLayout";
import LoginPage from "./pages/Login/LoginPage";

// Master data
import BranchPage from "./pages/master_data/BranchPage";
import DepartmentPage from "./pages/master_data/DepartmentPage";
import PositionPage from "./pages/master_data/PositionPage";
import ContractTypePage from "./pages/master_data/ContractTypePage";
import WorkGroupPage from "./pages/master_data/WorkGroupPage";
import HolidayPage from "./pages/master_data/HolidayPage";

// Recruitment
import CandidateListPage from "./pages/recruitment/CandidateListPage";
import CandidateFormPage from "./pages/recruitment/CandidateFormPage";
import CandidateDetailPage from "./pages/recruitment/CandidateDetailPage";
import InterviewPage from "./pages/recruitment/InterviewPage";
import RecruitmentDashboard from "./pages/recruitment/RecruitmentDashboard";

// Employees
import EmployeeListPage from "./pages/employees/EmployeeListPage";
import EmployeeFormPage from "./pages/employees/EmployeeFormPage";
import EmployeeDetailPage from "./pages/employees/EmployeeDetailPage";
import EmployeeDashboard from "./pages/employees/EmployeeDashboard";
import ContractReviewPage from "./pages/employees/ContractReviewPage";
import TransferPage from "./pages/employees/TransferPage";
import ResignationListPage from "./pages/employees/ResignationListPage";
import ResignationFormPage from "./pages/employees/ResignationFormPage";
import ResignationDetailPage from "./pages/employees/ResignationDetailPage";

// Accounts
import AccountPage from "./pages/accounts/AccountPage";
import ProfilePage from "./pages/accounts/ProfilePage";

// Supplies
import SupplyPage from "./pages/supplies/SupplyPage";
import ToolPage from "./pages/tools/ToolPage";
import SupplyReportPage from "./pages/supplies/SupplyReportPage";
import ToolReportPage from "./pages/tools/ToolReportPage";

// Insurance
import InsurancePage from "./pages/insurance/InsurancePage";
import EmployeeInsurancePage from "./pages/insurance/EmployeeInsurancePage";

// Salary
import SalaryStructurePage from "./pages/salary/SalaryStructurePage";
import SalaryStructureDetailPage from "./pages/salary/SalaryStructureDetailPage";
import SalaryAssignmentPage from "./pages/salary/SalaryAssignmentPage";
import PayrollPage from "./pages/salary/PayrollPage";

function PrivateRoute({ children, roles }) {
  const token = useSelector((state) => state.auth.token);
  const user = useSelector((state) => state.auth.user);

  if (!token) return <Navigate to="/login" />;
  if (roles && user && !roles.includes(user?.role))
    return <Navigate to="/unauthorized" />;
  return children;
}

function App() {
  const user = useSelector((state) => state.auth.user);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        {/* Unauthorized page */}
        <Route
          path="/unauthorized"
          element={
            <div style={{ textAlign: "center", padding: 48 }}>
              <h2>⛔ Bạn không có quyền truy cập trang này!</h2>
            </div>
          }
        />

        {/* Admin + HR Layout */}
        <Route
          path="/"
          element={
            <PrivateRoute roles={["admin", "hr"]}>
              <AdminLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/branches" />} />
          {/* Master Data */}
          <Route path="/branches" element={<BranchPage />} />
          <Route path="/departments" element={<DepartmentPage />} />
          <Route path="/positions" element={<PositionPage />} />
          <Route path="/contract-types" element={<ContractTypePage />} />
          <Route path="/work-groups" element={<WorkGroupPage />} />
          <Route path="/holidays" element={<HolidayPage />} />
          {/* Supplies */}
          <Route path="/supplies" element={<SupplyPage />} />
          <Route path="/tools" element={<ToolPage />} />
          <Route path="/supply-report" element={<SupplyReportPage />} />
          <Route path="/tool-report" element={<ToolReportPage />} />
          {/* Recruitment */}
          <Route path="/candidates" element={<CandidateListPage />} />
          <Route path="/candidates/new" element={<CandidateFormPage />} />
          <Route path="/candidates/:id" element={<CandidateDetailPage />} />
          <Route path="/candidates/:id/edit" element={<CandidateFormPage />} />
          <Route path="/interviews" element={<InterviewPage />} />
          <Route
            path="/recruitment-dashboard"
            element={<RecruitmentDashboard />}
          />
          {/* Employees */}
          <Route path="/employees" element={<EmployeeListPage />} />
          <Route path="/employees/new" element={<EmployeeFormPage />} />
          <Route path="/employees/:id" element={<EmployeeDetailPage />} />
          {/* <Route path="/employees/:id/edit" element={<EmployeeFormPage />} /> */}
          <Route path="/employee-dashboard" element={<EmployeeDashboard />} />
          <Route path="/contract-review" element={<ContractReviewPage />} />
          <Route path="/transfers" element={<TransferPage />} />
          <Route path="/resignations" element={<ResignationListPage />} />
          <Route path="/resignations/new" element={<ResignationFormPage />} />
          <Route path="/resignations/:id" element={<ResignationDetailPage />} />
          {/* Insurance */}
          <Route path="/insurance" element={<InsurancePage />} />

          {/* Salary */}
          <Route path="/salary/structures" element={<SalaryStructurePage />} />
          <Route path="/salary/structures/:id" element={<SalaryStructureDetailPage />} />
          <Route path="/salary/assignments" element={<SalaryAssignmentPage />} />
          <Route path="/salary/payrolls" element={<PayrollPage />} />
          {/* System - Admin only */}
          <Route
            path="/accounts"
            element={
              <PrivateRoute roles={["admin"]}>
                <AccountPage />
              </PrivateRoute>
            }
          />
        </Route>

        {/* Employee Layout */}
        <Route
          path="/employee"
          element={
            <PrivateRoute roles={["employee"]}>
              <EmployeeLayout />
            </PrivateRoute>
          }
        >
          <Route index element={<Navigate to="/employee/profile" />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="insurance" element={<EmployeeInsurancePage />} />
        </Route>

        {/* Redirect theo role sau khi login */}
        <Route
          path="*"
          element={
            user?.role === "employee" ? (
              <Navigate to="/employee/profile" />
            ) : (
              <Navigate to="/branches" />
            )
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
