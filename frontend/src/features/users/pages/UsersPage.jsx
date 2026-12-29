import { useState } from "react";

import {
    Users,
    CircleCheck,
    CircleX,
    Plus,
    Search,
    RefreshCw,
    TriangleAlert,
} from "lucide-react";

import { toast } from "sonner";

import StatCard from "@/components/common/StatCard.jsx";

import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";

import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
} from "@/components/ui/card.jsx";

import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
} from "@/components/ui/select.jsx";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog.jsx";

import { useAuth } from "@/features/auth/hooks/useAuth.js";

import {
    roleCodes,
    roleNames,
} from "@/components/layout/navigation.js";

import { useUsers } from "../hooks/useUsers.js";

import UserTable from "../components/UserTable.jsx";
import UserForm from "../components/UserForm.jsx";
import UserRolesDialog from "../components/UserRolesDialog.jsx";
import UserDetailsDialog from "../components/UserDetailsDialog.jsx";


const STATUS_OPTIONS = [
    { value: "all", label: "All statuses" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
];


const ROLE_OPTIONS = [
    { value: "all", label: "All roles" },

    ...roleCodes.map((role) => ({
        value: role,
        label: roleNames[role] || role,
    })),
];


const UsersPage = () => {

    const { user: currentUser } = useAuth();

    const {
        users,
        departments,
        loading,
        submitting,
        error,
        fetchUsers,
        addUser,
        editUser,
        changeUserStatus,
        changeUserRoles,
    } = useUsers();



    const [searchQuery, setSearchQuery] = useState("");
    const [departmentFilter, setDepartmentFilter] = useState("all");
    const [roleFilter, setRoleFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    const [formOpen, setFormOpen] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [detailsUser, setDetailsUser] = useState(null);
    const [rolesUser, setRolesUser] = useState(null);
    const [statusUser, setStatusUser] = useState(null);


    const totalUsers = users.length;

    const activeUsers = users.filter((user) => user.is_active).length;

    const inactiveUsers = totalUsers - activeUsers;


    const statistics = [
        {
            label: "Total Employees",
            value: totalUsers,
            description: "All registered employees",
            icon: Users,
        },
        {
            label: "Active Employees",
            value: activeUsers,
            description: "Currently active accounts",
            icon: CircleCheck,
        },
        {
            label: "Inactive Employees",
            value: inactiveUsers,
            description: "Currently disabled accounts",
            icon: CircleX,
        },
    ];


    const departmentOptions = [
        {
            value: "all",
            label: "All departments",
        },
        {
            value: "none",
            label: "Unassigned",
        },

        ...departments.map((department) => ({
            value: department.id,

            label: department.is_active
                ? department.name
                : `${department.name} (Inactive)`,
        })),
    ];

    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filteredUsers = users.filter((user) => {

        const matchesSearch = [
            user.full_name,
            user.email,
            user.employee_code,
        ].some((value) =>
            (value ?? "")
                .toLowerCase()
                .includes(normalizedQuery)
        );


        const matchesDepartment = departmentFilter === "all" ||
            (
                departmentFilter === "none" &&
                !user.department_id
            ) || user.department_id === departmentFilter;


        const matchesRole = roleFilter === "all" || Boolean(user.roles?.includes(roleFilter));

        const matchesStatus = statusFilter === "all" ||
            (
                statusFilter === "active" &&
                user.is_active
            ) ||
            (
                statusFilter === "inactive" &&
                !user.is_active
            );


        return (
            matchesSearch &&
            matchesDepartment &&
            matchesRole &&
            matchesStatus
        );
    });


    const hasActiveFilters = searchQuery.trim() !== "" ||
                             departmentFilter !== "all" ||
                             roleFilter !== "all" ||
                             statusFilter !== "all";

    const handleResetFilters = () => {
        setSearchQuery("");
        setDepartmentFilter("all");
        setRoleFilter("all");
        setStatusFilter("all");
    };

    const handleCreate = () => {
        setSelectedUser(null);
        setFormOpen(true);
    };



    const handleEdit = (user) => {
        setSelectedUser(user);
        setFormOpen(true);
    };


    const handleFormOpenChange = (nextOpen) => {
        setFormOpen(nextOpen);

        if (!nextOpen) {
            setSelectedUser(null);
        }
    };

    const notifyMutationSuccess = (result) => {

        toast.success(
            result.message || "Employee updated successfully."
        );

        if (!result.refreshed) {
            toast.warning(
                "Changes saved, but the employee list could not be refreshed."
            );
        }
    };


    const handleFormSubmit = async (payload) => {

        const result = selectedUser
            ? await editUser(
                selectedUser.id,
                payload
            )
            : await addUser(payload);


        if (result.success) {
            notifyMutationSuccess(result);
            handleFormOpenChange(false);
        }

        return result;
    };


    const handleView = (user) => {
        setDetailsUser(user);
    };

    const handleDetailsOpenChange = (nextOpen) => {

        if (!nextOpen) {
            setDetailsUser(null);
        }
    };


    const handleManageRoles = (user) => {
        setRolesUser(user);
    };

    const handleRolesOpenChange = (nextOpen) => {

        if (!nextOpen && !submitting) {
            setRolesUser(null);
        }
    };


    const handleRolesSubmit = async (roles) => {

        if (!rolesUser || submitting) {
            return {
                success: false,
                message: "Unable to update employee roles.",
            };
        }


        const isCurrentUser = rolesUser.id === currentUser?.id;

        if (
            isCurrentUser &&
            !roles.includes("ADMIN")
        ) {
            return {
                success: false,
                message:
                    "You cannot remove your own Administrator role.",
            };
        }


        const result = await changeUserRoles(
            rolesUser.id,
            roles
        );


        if (result.success) {
            notifyMutationSuccess(result);
            setRolesUser(null);
        }

        return result;
    };


    const handleStatusChange = (user) => {


        if (
            user.id === currentUser?.id &&
            user.is_active
        ) {
            toast.error(
                "You cannot deactivate your own account."
            );

            return;
        }

        setStatusUser(user);
    };


    const handleStatusDialogChange = (nextOpen) => {

        if (!nextOpen && !submitting) {
            setStatusUser(null);
        }
    };


    const handleConfirmStatusChange = async () => {

        if (!statusUser || submitting) return;


        const result = await changeUserStatus(
            statusUser.id,
            !statusUser.is_active
        );


        if (result.success) {
            notifyMutationSuccess(result);
            setStatusUser(null);
        } else {
            toast.error(result.message);
        }
    };


    const handleRefresh = async () => {

        const refreshed = await fetchUsers();

        if (!refreshed) {
            toast.error("Failed to refresh employees.");
        }
    };


    return (
        <div className="space-y-6">

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>

                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        Employees
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Manage employee accounts, departments
                        and access roles.
                    </p>

                </div>


                <Button
                    type="button"
                    size="lg"
                    onClick={handleCreate}
                    disabled={
                        loading ||
                        submitting ||
                        Boolean(error)
                    }
                    className="w-fit"
                >
                    <Plus aria-hidden="true" />

                    Add Employee

                </Button>

            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

                {loading && users.length === 0 ? (

                    Array.from(
                        { length: 3 },
                        (_, index) => (
                            <Skeleton
                                key={index}
                                className="h-36 rounded-xl"
                            />
                        )
                    )

                ) : (

                    statistics.map((stat) => (

                        <StatCard
                            key={stat.label}
                            {...stat}
                            value={
                                error && users.length === 0
                                    ? null
                                    : stat.value
                            }
                        />

                    ))

                )}

            </div>


            <Card>

                <CardHeader>

                    <div className="flex items-center justify-between gap-3">

                        <div className="space-y-1">

                            <CardTitle>
                                Employee Directory
                            </CardTitle>

                            <CardDescription>
                                View and manage all employee accounts.
                            </CardDescription>

                        </div>

                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={handleRefresh}
                            disabled={loading || submitting}
                            aria-label="Refresh employees"
                            title="Refresh employees"
                        >

                            <RefreshCw
                                aria-hidden="true"
                                className={
                                    loading
                                        ? "animate-spin"
                                        : undefined
                                }
                            />

                        </Button>

                    </div>

                </CardHeader>


                <CardContent className="space-y-4">


                    <div className="flex flex-col gap-3">


                        <div className="relative w-full">

                            <Search
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                            />

                            <Input
                                type="search"
                                placeholder="Search by name, email or employee code..."
                                aria-label="Search employees"
                                value={searchQuery}
                                onChange={(event) =>
                                    setSearchQuery(
                                        event.target.value
                                    )
                                }
                                className="pl-9"
                            />

                        </div>


                        <div className="flex flex-wrap items-center gap-3">


                            <Select
                                items={departmentOptions}
                                value={departmentFilter}
                                onValueChange={(value) =>
                                    setDepartmentFilter(
                                        value ?? "all"
                                    )
                                }
                            >

                                <SelectTrigger
                                    aria-label="Filter by department"
                                    className="w-full sm:w-48"
                                >
                                    <SelectValue />
                                </SelectTrigger>

                                <SelectContent>

                                    {departmentOptions.map(
                                        (option) => (

                                            <SelectItem
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </SelectItem>

                                        )
                                    )}

                                </SelectContent>

                            </Select>


                            <Select
                                items={ROLE_OPTIONS}
                                value={roleFilter}
                                onValueChange={(value) =>
                                    setRoleFilter(
                                        value ?? "all"
                                    )
                                }
                            >

                                <SelectTrigger
                                    aria-label="Filter by role"
                                    className="w-full sm:w-44"
                                >
                                    <SelectValue />
                                </SelectTrigger>

                                <SelectContent>

                                    {ROLE_OPTIONS.map(
                                        (option) => (

                                            <SelectItem
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </SelectItem>

                                        )
                                    )}

                                </SelectContent>

                            </Select>


                            <Select
                                items={STATUS_OPTIONS}
                                value={statusFilter}
                                onValueChange={(value) =>
                                    setStatusFilter(
                                        value ?? "all"
                                    )
                                }
                            >

                                <SelectTrigger
                                    aria-label="Filter by status"
                                    className="w-full sm:w-40"
                                >
                                    <SelectValue />
                                </SelectTrigger>

                                <SelectContent>

                                    {STATUS_OPTIONS.map(
                                        (option) => (

                                            <SelectItem
                                                key={option.value}
                                                value={option.value}
                                            >
                                                {option.label}
                                            </SelectItem>

                                        )
                                    )}

                                </SelectContent>

                            </Select>

                            {hasActiveFilters && (

                                <Button
                                    type="button"
                                    variant="ghost"
                                    onClick={handleResetFilters}
                                >
                                    Reset filters
                                </Button>

                            )}

                        </div>

                    </div>


                    {error && (

                        <div
                            role="alert"
                            className="flex flex-col gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between"
                        >

                            <div className="flex items-start gap-3">

                                <TriangleAlert
                                    aria-hidden="true"
                                    className="mt-0.5 size-5 shrink-0 text-destructive"
                                />

                                <div>

                                    <p className="font-medium text-destructive">
                                        Unable to load employees
                                    </p>

                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {error}
                                    </p>

                                    {users.length > 0 && (

                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Previously loaded records may be outdated.
                                        </p>

                                    )}

                                </div>

                            </div>


                            <Button
                                type="button"
                                variant="outline"
                                onClick={handleRefresh}
                                disabled={loading || submitting}
                            >
                                Try again
                            </Button>

                        </div>

                    )}


                    {loading && users.length === 0 ? (

                        <div
                            className="space-y-3"
                            aria-busy="true"
                            aria-label="Loading employees"
                        >

                            {Array.from(
                                { length: 5 },
                                (_, index) => (

                                    <Skeleton
                                        key={index}
                                        className="h-16 w-full"
                                    />

                                )
                            )}

                        </div>

                    ) : !error || users.length > 0 ? (

                        <>

                            <UserTable
                                users={filteredUsers}
                                submitting={
                                    submitting ||
                                    loading ||
                                    Boolean(error)
                                }
                                onView={handleView}
                                onEdit={handleEdit}
                                onManageRoles={handleManageRoles}
                                onStatusChange={handleStatusChange}
                            />


                            {/* Employee records count */}

                            <p
                                className="text-xs text-muted-foreground"
                                aria-live="polite"
                            >
                                Showing {filteredUsers.length} of{" "}
                                {totalUsers} employees
                            </p>

                        </>

                    ) : null}

                </CardContent>

            </Card>


            {formOpen && (

                <UserForm
                    key={selectedUser?.id ?? "create"}
                    open={formOpen}
                    onOpenChange={handleFormOpenChange}
                    user={selectedUser}
                    departments={departments}
                    submitting={submitting}
                    onSubmit={handleFormSubmit}
                />

            )}

            {detailsUser && (

                <UserDetailsDialog
                    open={Boolean(detailsUser)}
                    onOpenChange={handleDetailsOpenChange}
                    user={detailsUser}
                />

            )}


            {rolesUser && (

                <UserRolesDialog
                    key={rolesUser.id}
                    open={Boolean(rolesUser)}
                    onOpenChange={handleRolesOpenChange}
                    user={rolesUser}
                    submitting={submitting}
                    onSubmit={handleRolesSubmit}
                />

            )}


            {statusUser && (

                <Dialog
                    open={Boolean(statusUser)}
                    onOpenChange={handleStatusDialogChange}
                >

                    <DialogContent
                        className="sm:max-w-md"
                        showCloseButton={!submitting}
                    >

                        <DialogHeader>

                            <DialogTitle>

                                {statusUser.is_active
                                    ? "Deactivate Employee"
                                    : "Activate Employee"}

                            </DialogTitle>


                            <DialogDescription>

                                Are you sure you want to{" "}

                                {statusUser.is_active
                                    ? "deactivate"
                                    : "activate"}{" "}

                                <strong>
                                    {statusUser.full_name}
                                </strong>
                                ?

                            </DialogDescription>

                        </DialogHeader>


                        <p className="text-sm text-muted-foreground">

                            {statusUser.is_active
                                ? "This employee's account will be marked inactive. Existing employee records will remain unchanged."
                                : "This employee's account will be marked active again."}

                        </p>


                        <DialogFooter>

                            <Button
                                type="button"
                                variant="outline"
                                disabled={submitting}
                                onClick={() =>
                                    handleStatusDialogChange(false)
                                }
                            >
                                Cancel
                            </Button>


                            <Button
                                type="button"
                                variant={
                                    statusUser.is_active
                                        ? "destructive"
                                        : "default"
                                }
                                disabled={submitting}
                                onClick={handleConfirmStatusChange}
                            >

                                {submitting
                                    ? "Updating..."
                                    : statusUser.is_active
                                        ? "Deactivate"
                                        : "Activate"}

                            </Button>

                        </DialogFooter>

                    </DialogContent>

                </Dialog>

            )}

        </div>
    );
};

export default UsersPage;