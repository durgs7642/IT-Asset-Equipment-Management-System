
import {
    Laptop,
    ClipboardList,
    Clock,
    Wrench,
    PackageCheck,
    Activity,
} from "lucide-react";

import { useAuth } from "@/features/auth/hooks/useAuth";

import RoleDashboardLayout from "../components/RoleDashboardLayout";
import DashboardPanel from "../components/DashboardPanel";
import DashboardEmptyState from "../components/DashboardEmptyState";


function EmployeeDashboard() {
    const { user } = useAuth();

    const stats = [
        {
            key: "assignedAssets",
            label: "My Assigned Assets",
            value: null,
            description: "Equipment currently assigned to you",
            icon: Laptop,
        },
        {
            key: "myRequests",
            label: "My Requests",
            value: null,
            description: "Total equipment requests submitted",
            icon: ClipboardList,
        },
        {
            key: "pendingRequests",
            label: "Pending Requests",
            value: null,
            description: "Requests awaiting a decision",
            icon: Clock,
        },
        {
            key: "myMaintenance",
            label: "My Maintenance Requests",
            value: null,
            description: "Issues reported by you",
            icon: Wrench,
        },
    ];

    return (
        <RoleDashboardLayout
            user={user}
            eyebrow="EMPLOYEE WORKSPACE"
            description="View your assigned IT equipment, track equipment requests and monitor maintenance updates."
            stats={stats}
        >
            <DashboardPanel
                title="My Assigned Assets"
                description="View equipment currently assigned to you."
                icon={Laptop}
            >
                <DashboardEmptyState
                    title="No asset information available"
                    description="Your assigned laptops, desktops and other equipment will appear here."
                />
            </DashboardPanel>

            <DashboardPanel
                title="My Equipment Requests"
                description="Track your new equipment and replacement requests."
                icon={ClipboardList}
            >
                <DashboardEmptyState
                    title="No request information available"
                    description="Your submitted equipment requests and approval status will appear here."
                />
            </DashboardPanel>

            <DashboardPanel
                title="My Maintenance Requests"
                description="Monitor issues reported against your equipment."
                icon={Wrench}
            >
                <DashboardEmptyState
                    title="No maintenance information available"
                    description="Maintenance requests and repair progress for your assets will appear here."
                />
            </DashboardPanel>

            <DashboardPanel
                title="Recent Asset Activity"
                description="Review recent handovers, returns and asset updates."
                icon={Activity}
            >
                <DashboardEmptyState
                    title="No recent activity available"
                    description="Your recent asset-related activities will appear here."
                />
            </DashboardPanel>

            <DashboardPanel
                title="Asset Handover Status"
                description="Check equipment handover information."
                icon={PackageCheck}
            >
                <DashboardEmptyState
                    title="Handover information will appear here"
                    description="Pending and completed equipment handovers will be displayed here."
                />
            </DashboardPanel>
        </RoleDashboardLayout>
    );
}

export default EmployeeDashboard;
