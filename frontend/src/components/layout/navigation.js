import {
  ArrowLeftRight,
  BarChart3,
  Building2,
  ClipboardList,
  LayoutDashboard,
  Package,
  Settings,
  Tags,
  Users,
  Wrench,
} from "lucide-react";

export const roleCodes = ["ADMIN", "IT_MANAGER", "IT_SUPPORT", "EMPLOYEE"];

export const roleNames = {
  ADMIN: "Administrator",
  IT_MANAGER: "IT Manager",
  IT_SUPPORT: "IT Support Staff",
  EMPLOYEE: "Employee",
};

export const navigationItems = [
  {
    path: "/dashboard",
    title: "Dashboard",
    label: "Dashboard",
    group: "Workspace",
    icon: LayoutDashboard,
    roles: roleCodes,
    description: "A quick overview of your IT asset workspace.",
  },
  {
    path: "/assets",
    title: "Asset Inventory",
    label: "Asset Inventory",
    employeeLabel: "My Assets",
    group: "Management",
    icon: Package,
    // roles: roleCodes,
    roles: ["ADMIN", "IT_MANAGER", "IT_SUPPORT"],
    description: "Browse and manage asset records.",
  },
  {
    path: "/allocations",
    title: "Allocations",
    label: "Allocations",
    employeeLabel: "My Allocations",
    group: "Management",
    icon: ArrowLeftRight,
    roles: roleCodes,
    description: "Track asset assignments, handovers, and returns.",
  },
  {
    path: "/requests",
    title: "Equipment Requests",
    label: "Equipment Requests",
    group: "Management",
    icon: ClipboardList,
    roles: roleCodes,
    description: "Review and manage equipment requests.",
  },
  {
    path: "/maintenance",
    title: "Maintenance",
    label: "Maintenance",
    group: "Management",
    icon: Wrench,
    roles: roleCodes,
    description: "Track maintenance issues and repairs.",
  },
  {
    path: "/employees",
    title: "Employees",
    label: "Employees",
    group: "Administration",
    icon: Users,
    roles: ["ADMIN"],
    description: "View employee records and their assigned assets.",
  },
  {
    path: "/departments",
    title: "Departments",
    label: "Departments",
    group: "Administration",
    icon: Building2,
    roles: ["ADMIN"],
    description: "Manage organizational departments",
  },
  {
    path: "/categories",
    title: "Categories",
    label: "Categories",
    group: "Administration",
    icon: Tags,
    roles: ["ADMIN"],
    description: "Manage asset categories.",
  },
  {
    path: "/reports",
    title: "Reports",
    label: "Reports",
    group: "Administration",
    icon: BarChart3,
    roles: ["ADMIN", "IT_MANAGER", "IT_SUPPORT"],
    description: "Review asset and service reports.",
  },
  {
    path: "/settings",
    title: "Settings",
    label: "Settings",
    group: "Administration",
    icon: Settings,
    roles: roleCodes,
    description: "Manage account and system preferences.",
  },
];

export function getRoleName(roles = []) {
  const role = roleCodes.find((roleCode) => roles.includes(roleCode));
  return roleNames[role] || "Employee";
}

export function getNavigationForRoles(roles = []) {
  return navigationItems.filter((item) =>
    item.roles.some((role) => roles.includes(role))
  );
}
