// Central configuration of application routes
// Each route: { path, element, public?: boolean, role?: 'admin' | 'superAdmin' }
import SchedulingPage from "../pages/SchedulingPage/SchedulingPage.jsx";
import HomePage from "../pages/Public/HomePage.jsx";
import AdminPage from "../pages/AdminPage/AdminPage.jsx";
import GoogleCallbackBridge from "../pages/Public/GoogleCallbackBridge.jsx";
import AdminSettingsPage from "../pages/AdminPage/AdminSettingsPage/AdminSettingsPage.jsx";
import TenantManagementPage from "../pages/SuperAdmin/TenantManagementPage/TenantManagementPage.jsx";
import WhatsappAdminPage from "../pages/SuperAdmin/WhatsappAdmin/WhatsappAdminPage.jsx";
import UsersManagementPage from "../pages/SuperAdmin/UsersManagementPage/UsersManagementPage.jsx";
import AdminLayout from "../layout/AdminLayout.jsx";
import SuperAdminLayout from "../layout/SuperAdminLayout.jsx";
import AdminDashboardsPage from "../pages/AdminPage/Dashboards/AdminDashboardsPage.jsx";
import CalendarPage from "../pages/AdminPage/CalendarPage/CalendarPage.jsx";
import CalendarFullScreenPage from "../pages/AdminPage/CalendarPage/CalendarFullScreenPage.jsx";
import FullScreenLayout from "../layout/FullScreenLayout.jsx";
import LoginPage from "../pages/LoginPage/LoginPage.jsx";
import ForgotPassword from "../pages/LoginPage/ForgotPassword.jsx";
import ResetPassword from "../pages/LoginPage/ResetPassword.jsx";
import PrivacyPolicy from "../pages/PrivacyPolicyPage/PrivacyPolicy.jsx";
import PrivacyPolicyUser from "../pages/PrivacyPolicyUser.jsx";
import TermsPage from "../pages/TermPage/TermsPage.jsx";
import TermsUser from "../pages/TermsUser.jsx";
import DeleteDataPage from "../pages/DeleteData/DeleteDataPage.jsx";
import ManagerDashboard from "../pages/ManagerPage/ManagerDashboard.jsx";
import AccountPage from "../pages/Account/AccountPage.jsx";

// Roster System Pages
import RosterDashboard from "../pages/roster/RosterDashboard.jsx";
import PersonManagement from "../pages/roster/PersonManagement.jsx";
import SectorManagement from "../pages/roster/SectorManagement.jsx";
import RosterCalendar from "../pages/roster/RosterCalendar.jsx";
import RosterAssignment from "../pages/roster/RosterAssignment.jsx";
import RosterReports from "../pages/roster/RosterReports.jsx";
import RosterDetail from "../pages/roster/RosterDetail.jsx";
import RosterSettings from "../pages/roster/RosterSettings.jsx";
import RosterReminderTest from "../pages/roster/RosterReminderTest.jsx";
import PublicRosterCalendar from "../pages/PublicRosterCalendar.jsx";
import SectorRoles from "../pages/sector/SectorRoles.jsx";
import RoleChecklistEditor from "../pages/sector/RoleChecklistEditor.jsx";
import SectorManagersEditor from "../pages/sector/SectorManagersEditor.jsx";
import MyManagedSectors from "../pages/manager/MyManagedSectors.jsx";
import MyRosterChecklist from "../pages/roster/MyRosterChecklist.jsx";

export const routesConfig = [
  { path: "/", element: <HomePage />, public: true },
  { path: "/c/:slug", element: <SchedulingPage />, public: true },
  {
    path: "/public/:tenantSlug/roster-calendar",
    element: <PublicRosterCalendar />,
    public: true,
  },
  // Bridge for Google OAuth callback when static host returns the SPA for /api/* paths
  {
    path: "/api/auth/google/callback",
    element: <GoogleCallbackBridge />,
    public: true,
  },
  { path: "/login", element: <LoginPage />, public: true },
  { path: "/forgot-password", element: <ForgotPassword />, public: true },
  { path: "/reset-password", element: <ResetPassword />, public: true },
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
    path: "/admin/calendar",
    element: (
      <FullScreenLayout>
        <CalendarFullScreenPage />
      </FullScreenLayout>
    ),
    role: "admin",
  },
  {
    path: "/account",
    element: (
      <AdminLayout>
        <AccountPage />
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
  // Roster System Routes
  {
    path: "/rosters",
    element: (
      <AdminLayout>
        <RosterDashboard />
      </AdminLayout>
    ),
    role: "admin",
  },
  {
    path: "/rosters/settings",
    element: (
      <AdminLayout>
        <RosterSettings />
      </AdminLayout>
    ),
    role: "admin",
  },
  {
    path: "/rosters/persons",
    element: (
      <AdminLayout>
        <PersonManagement />
      </AdminLayout>
    ),
    role: "admin",
  },
  {
    path: "/rosters/sectors",
    element: (
      <AdminLayout>
        <SectorManagement />
      </AdminLayout>
    ),
    role: "admin",
  },
  {
    path: "/sectors/:id/roles",
    element: (
      <AdminLayout>
        <SectorRoles />
      </AdminLayout>
    ),
    role: "admin",
  },
  {
    path: "/sectors/:id/managers",
    element: (
      <AdminLayout>
        <SectorManagersEditor />
      </AdminLayout>
    ),
    role: "admin",
  },
  {
    path: "/sectors/:sectorId/roles/:roleId/checklist",
    element: (
      <AdminLayout>
        <RoleChecklistEditor />
      </AdminLayout>
    ),
    role: "admin",
  },
  {
    path: "/my-managed-sectors",
    element: (
      <AdminLayout>
        <MyManagedSectors />
      </AdminLayout>
    ),
    role: "manager",
  },
  {
    path: "/rosters/calendar",
    element: (
      <AdminLayout>
        <RosterCalendar />
      </AdminLayout>
    ),
    role: "admin",
  },
  {
    path: "/rosters/assignment",
    element: (
      <AdminLayout>
        <RosterAssignment />
      </AdminLayout>
    ),
    role: "admin",
  },
  {
    path: "/rosters/assignment/:id",
    element: (
      <AdminLayout>
        <RosterAssignment />
      </AdminLayout>
    ),
    role: "admin",
  },
  {
    path: "/rosters/:id",
    element: (
      <AdminLayout>
        <RosterDetail />
      </AdminLayout>
    ),
    role: "admin",
  },
  {
    path: "/my-roster/:rosterId/checklist",
    element: (
      <AdminLayout>
        <MyRosterChecklist />
      </AdminLayout>
    ),
    role: "admin",
  },
  {
    path: "/rosters/reports",
    element: (
      <AdminLayout>
        <RosterReports />
      </AdminLayout>
    ),
    role: "admin",
  },
  {
    path: "/rosters/reminder-test",
    element: (
      <AdminLayout>
        <RosterReminderTest />
      </AdminLayout>
    ),
    role: "admin",
  },
];
