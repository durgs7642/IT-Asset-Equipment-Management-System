import { createBrowserRouter, Navigate } from "react-router-dom";
import AuthPage from "@/features/auth/pages/AuthPage";
import ProtectedLayout from "@/components/layout/ProtectedLayout";
import RequireRole from "@/components/layout/RequireRole";
import { navigationItems, roleCodes } from "@/components/layout/navigation";
import ModulePlaceholder from "@/components/layout/ModulePlaceholder";
import DashboardRoleResolver from "@/features/dashboard/pages/DashboardRoleResolver";
import DepartmentsPage from "@/features/departments/pages/DepartmentsPage";
import UsersPage from "@/features/users/pages/UsersPage";
import CategoriesPage from "@/features/assetCategories/pages/CategoriesPage";
import AssetsPage from "@/features/assets/pages/AssetsPage";
import EquipmentRequestsPage from "@/features/equipmentRequests/pages/EquipmentRequestsPage";


const modulePages = {
  "/departments": DepartmentsPage,
  "/employees": UsersPage,
  "/categories": CategoriesPage,
  "/assets": AssetsPage,
  "/requests": EquipmentRequestsPage,
};

const moduleRoutes = navigationItems
  .filter((item) => item.path !== "/dashboard")
  .map((item) => {
    const PageComponent = modulePages[item.path];
    return {
      path: item.path.slice(1),
      element: (
        <RequireRole allowedRoles={item.roles}>
          {PageComponent ? ( <PageComponent />) : ( <ModulePlaceholder title={item.title} /> )}
        </RequireRole>
      ),
    };
  });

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
