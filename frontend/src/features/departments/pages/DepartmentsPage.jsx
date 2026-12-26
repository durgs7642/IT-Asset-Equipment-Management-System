
import { useState } from "react";

import {
    Building2,
    CircleCheck,
    CircleX,
    Plus,
    Search,
    RefreshCw,
    TriangleAlert,
} from "lucide-react";

import { toast } from "sonner";

import StatCard from "@/components/common/StatCard";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
} from "@/components/ui/card";

import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
} from "@/components/ui/select";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";

import { useDepartments } from "../hooks/useDepartments";
import DepartmentTable from "../components/DepartmentTable";
import DepartmentForm from "../components/DepartmentForm";

const STATUS_OPTIONS = [
    { value: "all", label: "All statuses" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
];

const DepartmentsPage = () => {
    const {
        departments,
        loading,
        submitting,
        error,
        fetchDepartments,
        addDepartment,
        editDepartment,
        changeDepartmentStatus,
    } = useDepartments();

    
    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    
    const [formOpen, setFormOpen] = useState(false);
    const [selectedDepartment, setSelectedDepartment] =
        useState(null);

    
    const [statusDepartment, setStatusDepartment] =
        useState(null);

    
    const totalDepartments = departments.length;

    const activeDepartments = departments.filter(
        (department) => department.is_active
    ).length;

    const inactiveDepartments =
        totalDepartments - activeDepartments;

    const statistics = [
        {
            label: "Total Departments",
            value: totalDepartments,
            description: "All organizational departments",
            icon: Building2,
        },
        {
            label: "Active Departments",
            value: activeDepartments,
            description: "Available for user assignment",
            icon: CircleCheck,
        },
        {
            label: "Inactive Departments",
            value: inactiveDepartments,
            description: "Currently disabled departments",
            icon: CircleX,
        },
    ];

    
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filteredDepartments = departments.filter(
        (department) => {
            const matchesSearch =
                department.name
                    .toLowerCase()
                    .includes(normalizedQuery) ||
                (department.description ?? "")
                    .toLowerCase()
                    .includes(normalizedQuery);

            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "active" &&
                    department.is_active) ||
                (statusFilter === "inactive" &&
                    !department.is_active);

            return matchesSearch && matchesStatus;
        }
    );

    
    const handleCreate = () => {
        setSelectedDepartment(null);
        setFormOpen(true);
    };

    const handleEdit = (department) => {
        setSelectedDepartment(department);
        setFormOpen(true);
    };

    const handleFormOpenChange = (nextOpen) => {
        setFormOpen(nextOpen);

        if (!nextOpen) {
            setSelectedDepartment(null);
        }
    };

    
    const notifyMutationSuccess = (result) => {
        toast.success(result.message);

        if (!result.refreshed) {
            toast.warning(
                "Changes saved, but the department list could not be refreshed."
            );
        }
    };

   
    const handleFormSubmit = async (payload) => {
        const result = selectedDepartment
            ? await editDepartment(
                selectedDepartment.id,
                payload
            )
            : await addDepartment(payload);

        if (result.success) {
            notifyMutationSuccess(result);
            handleFormOpenChange(false);
        }

        return result;
    };

    
    const handleStatusChange = (department) => {
        setStatusDepartment(department);
    };

    const handleStatusDialogChange = (nextOpen) => {
        if (!nextOpen && !submitting) {
            setStatusDepartment(null);
        }
    };

    const handleConfirmStatusChange = async () => {
        if (!statusDepartment || submitting) return;

        const result = await changeDepartmentStatus(
            statusDepartment.id,
            !statusDepartment.is_active
        );

        if (result.success) {
            notifyMutationSuccess(result);
            setStatusDepartment(null);
        } else {
            toast.error(result.message);
        }
    };

    
    const handleRefresh = async () => {
        const refreshed = await fetchDepartments();

        if (!refreshed) {
            toast.error("Failed to refresh departments.");
        }
    };

    return (
        <div className="space-y-6">
            
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        Departments
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Manage organizational departments and their
                        status.
                    </p>
                </div>

                <Button
                    type="button"
                    size="lg"
                    onClick={handleCreate}
                    disabled={submitting}
                    className="w-fit"
                >
                    <Plus aria-hidden="true" />
                    Add Department
                </Button>
            </div>

        
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {loading && departments.length === 0
                    ? Array.from({ length: 3 }, (_, index) => (
                        <Skeleton
                            key={index}
                            className="h-36 rounded-xl"
                        />
                    ))
                    : statistics.map((stat) => (
                        <StatCard
                            key={stat.label}
                            {...stat}
                            value={
                                error && departments.length === 0
                                    ? null
                                    : stat.value
                            }
                        />
                    ))}
            </div>

            
            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between gap-3">
                        <div className="space-y-1">
                            <CardTitle>
                                Department Directory
                            </CardTitle>

                            <CardDescription>
                                View and manage all departments.
                            </CardDescription>
                        </div>

                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={handleRefresh}
                            disabled={loading || submitting}
                            aria-label="Refresh departments"
                            title="Refresh departments"
                        >
                            <RefreshCw
                                aria-hidden="true"
                                className={
                                    loading ? "animate-spin" : undefined
                                }
                            />
                        </Button>
                    </div>
                </CardHeader>

                <CardContent className="space-y-4">
                   
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="relative w-full sm:max-w-sm">
                            <Search
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                            />

                            <Input
                                type="search"
                                placeholder="Search departments..."
                                aria-label="Search departments"
                                value={searchQuery}
                                onChange={(event) =>
                                    setSearchQuery(event.target.value)
                                }
                                className="pl-9"
                            />
                        </div>

                        <Select
                            items={STATUS_OPTIONS}
                            value={statusFilter}
                            onValueChange={(value) =>
                                setStatusFilter(value ?? "all")
                            }
                        >
                            <SelectTrigger
                                aria-label="Filter departments by status"
                                className="w-full sm:w-40"
                            >
                                <SelectValue />
                            </SelectTrigger>

                            <SelectContent>
                                {STATUS_OPTIONS.map((option) => (
                                    <SelectItem
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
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
                                        Unable to load departments
                                    </p>

                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {error}
                                    </p>

                                    {departments.length > 0 && (
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Previously loaded records may be
                                            outdated.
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

                    
                    {loading && departments.length === 0 ? (
                        <div
                            className="space-y-3"
                            aria-busy="true"
                            aria-label="Loading departments"
                        >
                            {Array.from({ length: 5 }, (_, index) => (
                                <Skeleton
                                    key={index}
                                    className="h-14 w-full"
                                />
                            ))}
                        </div>
                    ) : !error || departments.length > 0 ? (
                        <>
                            <DepartmentTable
                                departments={filteredDepartments}
                                submitting={submitting || loading}
                                onEdit={handleEdit}
                                onStatusChange={handleStatusChange}
                            />

                            <p
                                className="text-xs text-muted-foreground"
                                aria-live="polite"
                            >
                                Showing {filteredDepartments.length} of{" "}
                                {totalDepartments} departments
                            </p>
                        </>
                    ) : null}
                </CardContent>
            </Card>

            
            {formOpen && (
                <DepartmentForm
                    key={selectedDepartment?.id ?? "create"}
                    open={formOpen}
                    onOpenChange={handleFormOpenChange}
                    department={selectedDepartment}
                    submitting={submitting}
                    onSubmit={handleFormSubmit}
                />
            )}

           
            {statusDepartment && (
                <Dialog
                    open={Boolean(statusDepartment)}
                    onOpenChange={handleStatusDialogChange}
                >
                    <DialogContent
                        className="sm:max-w-md"
                        showCloseButton={!submitting}
                    >
                        <DialogHeader>
                            <DialogTitle>
                                {statusDepartment.is_active
                                    ? "Deactivate Department"
                                    : "Activate Department"}
                            </DialogTitle>

                            <DialogDescription>
                                Are you sure you want to{" "}
                                {statusDepartment.is_active
                                    ? "deactivate"
                                    : "activate"}{" "}
                                <strong>{statusDepartment.name}</strong>?
                            </DialogDescription>
                        </DialogHeader>

                        <p className="text-sm text-muted-foreground">
                            {statusDepartment.is_active
                                ? "Existing user assignments will remain unchanged. Inactive departments will not be available for new user assignments."
                                : "This department will become available for user assignments again."}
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
                                    statusDepartment.is_active
                                        ? "destructive"
                                        : "default"
                                }
                                disabled={submitting}
                                onClick={handleConfirmStatusChange}
                            >
                                {submitting
                                    ? "Updating..."
                                    : statusDepartment.is_active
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

export default DepartmentsPage;