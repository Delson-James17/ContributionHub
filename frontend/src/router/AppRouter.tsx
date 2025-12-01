import { BrowserRouter, Routes, Route } from "react-router-dom";
import LoginPage from "../pages/auth/LoginPage";
import RegisterPage from "../pages/auth/RegisterPage";
import ProjectListPage from "../pages/projects/ProjectListPage";
import ProtectedRoute from "../components/ProtectedRoute";
import ProjectApprovalPage from "../pages/projects/ProjectApprovalPage";
import TimelinePage from "../pages/projects/TimelinePage";
import WalletPage from "../pages/wallet/WalletPage";
import MainLayout from "../layout/MainLayout";
import ProjectCreatePage from "../pages/projects/ProjectCreatePage";
import ProjectDetailsPage from "../pages/projects/ProjectDetailsPage";
import ManagerDashboardPage from "../pages/dashboard/ManagerDashboardPage";
import ContributorDashboardPage from "../pages/dashboard/ContributorDashboardPage";
import NotificationsPage from "../pages/notifications/NotificationsPage";
import AdminSettingsPage from "../pages/admin/AdminSettingsPage";
import SubmitContributionPage from "../pages/contributions/SubmitContributionPage";
import MyContributionsPage from "../pages/contributions/MyContributionsPage";
import PendingContributionsPage from "../pages/contributions/PendingContributionsPage";
import RoleRedirect from "../components/RoleRedirect";

export const AppRouter = () => {
  return (
    <BrowserRouter>
      <Routes>
        {/* PUBLIC ROUTES */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />

        {/* DEFAULT ROUTE — REDIRECT USER BY ROLE */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <RoleRedirect />
            </ProtectedRoute>
          }
        />

        {/* PROJECT LIST */}
        <Route
          path="/projects"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ProjectListPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* MANAGER CAN CREATE PROJECT */}
        <Route
          path="/projects/create"
          element={
            <ProtectedRoute roles={["manager"]}>
              <MainLayout>
                <ProjectCreatePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* PROJECT DETAILS */}
        <Route
          path="/projects/:projectId"
          element={
            <ProtectedRoute>
              <MainLayout>
                <ProjectDetailsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* CONTRIBUTOR APPROVAL */}
        <Route
          path="/projects/:projectId/approve"
          element={
            <ProtectedRoute roles={["contributor"]}>
              <MainLayout>
                <ProjectApprovalPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* TIMELINE */}
        <Route
          path="/projects/:projectId/timeline"
          element={
            <ProtectedRoute>
              <MainLayout>
                <TimelinePage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* WALLET */}
        <Route
          path="/wallet"
          element={
            <ProtectedRoute>
              <MainLayout>
                <WalletPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* DASHBOARDS */}
        <Route
          path="/manager"
          element={
            <ProtectedRoute roles={["manager"]}>
              <MainLayout>
                <ManagerDashboardPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/contributors"
          element={
            <ProtectedRoute roles={["contributor"]}>
              <MainLayout>
                <ContributorDashboardPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* NOTIFICATIONS */}
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <MainLayout>
                <NotificationsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* ADMIN SETTINGS */}
        <Route
          path="/admin/settings"
          element={
            <ProtectedRoute roles={["admin"]}>
              <MainLayout>
                <AdminSettingsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        {/* CONTRIBUTIONS */}
        <Route
          path="/contributions/submit"
          element={
            <ProtectedRoute roles={["contributor"]}>
              <MainLayout>
                <SubmitContributionPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/contributions/my"
          element={
            <ProtectedRoute roles={["contributor"]}>
              <MainLayout>
                <MyContributionsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />

        <Route
          path="/contributions/pending"
          element={
            <ProtectedRoute roles={["manager"]}>
              <MainLayout>
                <PendingContributionsPage />
              </MainLayout>
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
};
