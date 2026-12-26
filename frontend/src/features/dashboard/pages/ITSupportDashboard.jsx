
import {
    Wrench,
    Clock,
    PackageCheck,
    RotateCcw,
    ClipboardList,
    Activity,
} from "lucide-react";

import { useAuth } from "@/features/auth/hooks/useAuth";

import RoleDashboardLayout from "../components/RoleDashboardLayout";
import DashboardPanel from "../components/DashboardPanel";
import DashboardEmptyState from "../components/DashboardEmptyState";


function ITSupportDashboard() {
    const { user } = useAuth();

    const stats = [
        {
            key: "openMaintenance",
            label: "Open Maintenance",
            value: null,
            description: "Issues awaiting attention",
            icon: Wrench,
        },
        {
            key: "repairsInProgress",
            label: "Repairs In Progress",
            value: null,
            description: "Currently ongoing repair tasks",
            icon: Clock,
        },
        {
            key: "pendingHandovers",
            label: "Pending Handovers",
            value: null,
            description: "Equipment awaiting handover",
            icon: PackageCheck,
        },
        {
            key: "pendingReturns",
            label: "Pending Returns",
            value: null,
            description: "Equipment awaiting inspection",
            icon: RotateCcw,
        },
    ];

    return (
        <RoleDashboardLayout
            user={user}
            eyebrow="IT SUPPORT WORKSPACE"
            description="Manage maintenance requests, equipment repairs, employee handovers and asset returns."
            stats={stats}
            >
            <DashboardPanel
                title="Maintenance Queue"
                description="Review open issues and assigned repair tasks."
                icon={Wrench}
            >
                <DashboardEmptyState
                    title="Maintenance information will appear here"
                    description="Open issues, priority, assigned technicians and repair progress will be displayed here."
                />
            </DashboardPanel>

            <DashboardPanel
                title="Pending Handovers"
                description="Track equipment waiting for employee handover."
                icon={PackageCheck}
            >
                <DashboardEmptyState
                    title="Handover information will appear here"
                    description="Equipment allocations awaiting employee handover confirmation will be displayed here."
                />
            </DashboardPanel>

            <DashboardPanel
                title="Asset Returns"
                description="Review returned equipment and its condition."
                icon={RotateCcw}
            >
                <DashboardEmptyState
                    title="Return information will appear here"
                    description="Pending returns and equipment condition inspections will be displayed here."
                />
            </DashboardPanel>

            <DashboardPanel
                title="Assigned Repair Tasks"
                description="Track maintenance tasks assigned to you."
                icon={ClipboardList}
            >
                <DashboardEmptyState
                    title="Assigned repair tasks will appear here"
                    description="Your assigned maintenance tasks and their current status will be displayed here."
                />
            </DashboardPanel>

            <DashboardPanel
                title="Recent Maintenance Updates"
                description="Monitor recently updated repair requests."
                icon={Activity}
            >
                <DashboardEmptyState
                    title="No recent updates available"
                    description="Maintenance progress and resolution updates will appear here."
                />
            </DashboardPanel>
        </RoleDashboardLayout>
    );
}

export default ITSupportDashboard;
