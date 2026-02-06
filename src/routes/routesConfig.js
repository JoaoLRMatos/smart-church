// Central configuration of application routes
// Each route: { path, element, public?: boolean, role?: 'admin' | 'superAdmin' }
import SchedulingPage from "../pages/SchedulingPage/SchedulingPage.jsx";
import HomePage from "../pages/Public/HomePage.jsx";
import AdminPage from "../pages/AdminPage/AdminPage.jsx";
import AdminSettingsPage from "../pages/AdminPage/AdminSettingsPage/AdminSettingsPage.jsx";
import TenantManagementPage from "../pages/SuperAdmin/TenantManagementPage/TenantManagementPage.jsx";
import WhatsappAdminPage from "../pages/SuperAdmin/WhatsappAdmin/WhatsappAdminPage.jsx";
import UsersManagementPage from "../pages/SuperAdmin/UsersManagementPage/UsersManagementPage.jsx";
import AdminLayout from "../layout/AdminLayout.jsx";
import SuperAdminLayout from "../layout/SuperAdminLayout.jsx";
import AdminDashboardsPage from "../pages/AdminPage/Dashboards/AdminDashboardsPage.jsx";
import LoginPage from "../pages/LoginPage/LoginPage.jsx";
import PrivacyPolicy from "../pages/PrivacyPolicyPage/PrivacyPolicy.jsx";
import PrivacyPolicyUser from "../pages/PrivacyPolicyUser.jsx";
import TermsPage from "../pages/TermPage/TermsPage.jsx";
import TermsUser from "../pages/TermsUser.jsx";
import DeleteDataPage from "../pages/DeleteData/DeleteDataPage.jsx";
import ManagerDashboard from "../pages/ManagerPage/ManagerDashboard.jsx";

export const routesConfig = [
  { path: "/", element: <HomePage />, public: true },
  { path: "/c/:slug", element: <SchedulingPage />, public: true },
  { path: "/login", element: <LoginPage />, public: true },
  { path: "/privacy", element: <PrivacyPolicy />, public: true },
  { path: "/privacy-user", element: <PrivacyPolicyUser />, public: true },
  { path: "/delete-data", element: <DeleteDataPage />, public: true },
  { path: "/terms", element: <TermsPage />, public: true },
  { path: "/terms-user", element: <TermsUser />, public: true },
  {
    path: "/admin",
    element: (
      <AdminLayout>
        <AdminPage />
      </AdminLayout>
    ),
    role: "admin",
  },
  {
    path: "/admin/dashboards",
    element: (
      <AdminLayout>
        <AdminDashboardsPage />
      </AdminLayout>
    ),
    role: "admin",
  },
  {
    path: "/admin/settings",
    element: (
      <AdminLayout>
        <AdminSettingsPage />
      </AdminLayout>
    ),
    role: "admin",
  },
  {
    path: "/manager",
    element: (
      <AdminLayout>
        <ManagerDashboard />
      </AdminLayout>
    ),
    role: "manager",
  },
  {
    path: "/super-admin/tenants",
    element: (
      <SuperAdminLayout>
        <TenantManagementPage />
      </SuperAdminLayout>
    ),
    role: "superAdmin",
  },
  {
    path: "/super-admin/whatsapp",
    element: (
      <SuperAdminLayout>
        <WhatsappAdminPage />
      </SuperAdminLayout>
    ),
    role: "superAdmin",
  },
  {
    path: "/super-admin/users",
    element: (
      <SuperAdminLayout>
        <UsersManagementPage />
      </SuperAdminLayout>
    ),
    role: "superAdmin",
  },
];
