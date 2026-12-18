import { createBrowserRouter, Navigate } from "react-router-dom";
import AuthPage from "@/features/auth/pages/AuthPage";
import ProtectedLayout from "@/components/layout/ProtectedLayout";
import RequireRole from "@/components/layout/RequireRole";
import { navigationItems, roleCodes } from "@/components/layout/navigation";
import DashboardPage from "@/features/dashboard/pages/DashboardPage";
import ModulePlaceholder from "@/components/layout/ModulePlaceholder";
import DashboardRoleResolver from "@/features/dashboard/pages/DashboardRoleResolver";

const moduleRoutes = navigationItems
  .filter((item) => item.path !== "/dashboard")
  .map((item) => ({
    path: item.path.slice(1),
    element: (
      <RequireRole allowedRoles={item.roles}>
        <ModulePlaceholder title={item.title} />
      </RequireRole>
    ),
  }));

export const router = createBrowserRouter([
  {
    path: "/login",
    element: <AuthPage />,
  },
  {
    path: "/",
    element: <ProtectedLayout />,
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      {
        path: "dashboard",
        element: (
          <RequireRole allowedRoles={roleCodes}>
            <DashboardRoleResolver />
          </RequireRole>
        ),
      },
      ...moduleRoutes,
    ],
  },
  {
    path: "*",
    element: <Navigate to="/" replace />,
  },
]);
