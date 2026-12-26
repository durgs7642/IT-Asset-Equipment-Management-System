
import {
    Users,
    Building2,
    Laptop,
    ClipboardCheck,
    Activity,
    ShieldCheck,
} from "lucide-react";

import { useAuth } from "@/features/auth/hooks/useAuth";

import RoleDashboardLayout from "../components/RoleDashboardLayout";
import DashboardPanel from "../components/DashboardPanel";
import DashboardEmptyState from "../components/DashboardEmptyState";


function AdminDashboard() {
    const { user } = useAuth();

    const   stats = [
        {
            key: "totalUsers",
            label: "Total Users",
            value: null,
            description: "Registered system users",
            icon: Users,
        },
        {
            key: "totalDepartments",
            label: "Departments",
            value: null,
            description: "Organization departments",
            icon: Building2,
        },
        {
            key: "totalAssets",
            label: "Total Assets",
            value: null,
            description: "Registered IT equipment",
            icon: Laptop,
        },
        {
            key: "activeAllocations",
            label: "Active Allocations",
            value: null,
            description: "Currently assigned assets",
            icon: ClipboardCheck,
        },
    ];

    return (
        <RoleDashboardLayout
            user={user}
            eyebrow="ADMINISTRATOR WORKSPACE"
            description="Monitor your organization's users, departments, IT assets, allocations, and overall system activity."
            stats={stats}
        >
            <DashboardPanel
                title="Organization Overview"
                description="Get an overview of users, departments and asset inventory."
                icon={ShieldCheck}
            >
                <DashboardEmptyState
                    title="Organization data will appear here"
                    description="User, department and asset statistics will be displayed once the dashboard API is connected."
                />
            </DashboardPanel>

            <DashboardPanel
                title="Recent System Activity"
                description="Monitor important activities across the application."
                icon={Activity}
            >
                <DashboardEmptyState
                    title="No activity data available yet"
                    description="Recent user actions, asset updates and system activities will appear here."
                />
            </DashboardPanel>

            <DashboardPanel
                title="Asset Overview"
                description="Monitor the organization's equipment inventory."
                icon={Laptop}
            >
                <DashboardEmptyState
                    title="Asset summary will appear here"
                    description="Available, assigned, under-maintenance and retired asset counts will appear here."
                />
            </DashboardPanel>

            <DashboardPanel
                title="User and Department Overview"
                description="Monitor organizational structure."
                icon={Users}
            >
                <DashboardEmptyState
                    title="User summary will appear here"
                    description="Employee distribution across departments will appear here."
                />
            </DashboardPanel>
        </RoleDashboardLayout>
    );
}

export default AdminDashboard;
