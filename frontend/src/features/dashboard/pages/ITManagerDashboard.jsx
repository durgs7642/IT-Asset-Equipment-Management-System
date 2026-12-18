
import {
    Laptop,
    PackageCheck,
    ArrowLeftRight,
    ClipboardCheck,
    ShieldAlert,
    Wrench,
} from "lucide-react";

import { useAuth } from "@/features/auth/hooks/useAuth";

import RoleDashboardLayout from "../components/RoleDashboardLayout";
import DashboardPanel from "../components/DashboardPanel";
import DashboardEmptyState from "../components/DashboardEmptyState";


function ITManagerDashboard() {
    const { user } = useAuth();

    const stats = [
        {
            key: "totalAssets",
            label: "Total Assets",
            value: null,
            description: "Total registered equipment",
            icon: Laptop,
        },
        {
            key: "availableAssets",
            label: "Available Assets",
            value: null,
            description: "Equipment ready for allocation",
            icon: PackageCheck,
        },
        {
            key: "pendingApprovals",
            label: "Pending Approvals",
            value: null,
            description: "Requests awaiting your review",
            icon: ClipboardCheck,
        },
        {
            key: "expiringWarranties",
            label: "Expiring Warranties",
            value: null,
            description: "Assets approaching warranty expiry",
            icon: ShieldAlert,
        },
    ];

    return (
        <RoleDashboardLayout
            user={user}
            eyebrow="IT MANAGER WORKSPACE"
            description="Monitor asset availability, employee allocations, equipment approvals, maintenance and warranty information."
            stats={stats}
        >
            <DashboardPanel
                title="Pending Equipment Approvals"
                description="Review new equipment and replacement requests."
                icon={ClipboardCheck}
            >
                <DashboardEmptyState
                    title="Approval information will appear here"
                    description="Equipment requests awaiting your approval will be displayed here."
                />
            </DashboardPanel>

            <DashboardPanel
                title="Asset Availability"
                description="Monitor available and assigned equipment."
                icon={PackageCheck}
            >
                <DashboardEmptyState
                    title="Asset availability data will appear here"
                    description="Asset availability, assignment and utilization information will be displayed here."
                />
            </DashboardPanel>

            <DashboardPanel
                title="Maintenance Overview"
                description="Monitor repair activity across the organization."
                icon={Wrench}
            >
                <DashboardEmptyState
                    title="Maintenance data will appear here"
                    description="Open maintenance requests and repair progress will be displayed here."
                />
            </DashboardPanel>

            <DashboardPanel
                title="Warranty Overview"
                description="Keep track of assets approaching warranty expiry."
                icon={ShieldAlert}
            >
                <DashboardEmptyState
                    title="Warranty information will appear here"
                    description="Upcoming and expired asset warranties will be displayed here."
                />
            </DashboardPanel>

            <DashboardPanel
                title="Active Allocations"
                description="Monitor equipment currently assigned to employees."
                icon={ArrowLeftRight}
            >
                <DashboardEmptyState
                    title="Allocation information will appear here"
                    description="Active equipment assignments and employee details will be displayed here."
                />
            </DashboardPanel>
        </RoleDashboardLayout>
    );
}

export default ITManagerDashboard;
