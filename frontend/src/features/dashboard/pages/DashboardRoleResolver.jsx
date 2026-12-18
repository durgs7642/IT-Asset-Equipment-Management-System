
import { useAuth } from "@/features/auth/hooks/useAuth";

import AdminDashboard from "./AdminDashboard";
import ITManagerDashboard from "./ITManagerDashboard";
import ITSupportDashboard from "./ITSupportDashboard";
import EmployeeDashboard from "./EmployeeDashboard";

import AccessDeniedPage from "@/components/layout/AccessDeniedPage";


function DashboardRoleResolver() {
    const { user } = useAuth();

    const roles = user?.roles || [];

  
    if (roles.includes("ADMIN")) {
        return <AdminDashboard />;
    }

 
    if (roles.includes("IT_MANAGER")) {
        return <ITManagerDashboard />;
    }


    if (roles.includes("IT_SUPPORT")) {
        return <ITSupportDashboard />;
    }


    if (roles.includes("EMPLOYEE")) {
        return <EmployeeDashboard />;
    }

    return <AccessDeniedPage />;
}

export default DashboardRoleResolver;
