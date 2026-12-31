import { useMemo, useState } from "react";

import {
    Plus,
    Search,
    RefreshCw,
    ClipboardList,
    Clock,
    CheckCircle2,
    XCircle,
    Ban,
    PackageCheck,
    AlertCircle,
    LoaderCircle,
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

import {useEquipmentRequests,} from "../hooks/useEquipmentRequests.js";

import {
    REQUEST_TYPE_LABELS,
    REQUEST_STATUS_CONFIG,
    getRequestTypeLabel,
} from "../utils/equipmentRequestUtils.js";

import EquipmentRequestForm from "../components/EquipmentRequestForm.jsx";

import EquipmentRequestTable from "../components/EquipmentRequestTable.jsx";

import EquipmentRequestDetailsDialog from "../components/EquipmentRequestDetailsDialog.jsx";

import EquipmentRequestReviewDialog from "../components/EquipmentRequestReviewDialog.jsx";


const STATUS_OPTIONS = [
    {
        value: "ALL",
        label: "All Statuses",
    },

    ...Object.entries(REQUEST_STATUS_CONFIG).map(
        ([value, config]) => ({
            value,
            label: config.label,
        })
    ),
];

const TYPE_OPTIONS = [
    {
        value: "ALL",
        label: "All Types",
    },

    ...Object.entries(REQUEST_TYPE_LABELS).map(
        ([value, label]) => ({
            value,
            label,
        })
    ),
];


const STAT_CONFIG = [
    {
        key: "total",
        label: "Total Requests",
        description: "All equipment requests",
        icon: ClipboardList,
    },
    {
        key: "PENDING",
        label: "Pending",
        description: "Awaiting review",
        icon: Clock,
    },
    {
        key: "APPROVED",
        label: "Approved",
        description: "Awaiting fulfillment",
        icon: CheckCircle2,
    },
    {
        key: "REJECTED",
        label: "Rejected",
        description: "Declined requests",
        icon: XCircle,
    },
    {
        key: "CANCELLED",
        label: "Cancelled",
        description: "Cancelled by requester",
        icon: Ban,
    },
    {
        key: "FULFILLED",
        label: "Fulfilled",
        description: "Completed requests",
        icon: PackageCheck,
    },
];

const StatisticsSkeleton = () => {
    return (
        <>
            {STAT_CONFIG.map((stat) => (
                <Skeleton
                    key={stat.key}
                    className="h-32 w-full rounded-xl"
                />
            ))}
        </>
    );
};


const RequestTableSkeleton = () => {
    return (
        <div className="space-y-3">
            <Skeleton className="h-10 w-full" />
            {Array.from({ length: 5 }).map(
                (_, index) => (
                    <Skeleton key={index} className="h-14 w-full" />
                )
            )}
        </div>
    );
};


const EquipmentRequestsPage = () => {
    const {
        requests,
        categories,
        loading,
        categoriesLoading,
        submitting,
        error,
        categoriesError,
        canViewAllRequests,
        canApproveRequest,
        canRejectRequest,
        canCancelRequest,
        fetchRequests,
        fetchCategories,
        addRequest,
        approveRequest,
        rejectRequest,
        cancelRequest,
    } = useEquipmentRequests();


    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [typeFilter, setTypeFilter] = useState("ALL");
    const [formOpen, setFormOpen] = useState(false);
    const [detailsOpen, setDetailsOpen] = useState(false);
    const [reviewOpen, setReviewOpen] = useState(false);
    const [cancelOpen, setCancelOpen] = useState(false);
    const [reviewMode, setReviewMode] = useState("approve");
    const [selectedRequestId, setSelectedRequestId] = useState(null);

    const selectedRequest = requests.find((request) => request.id === selectedRequestId) || null;

    const statistics = useMemo(() => {
        const counts = {
            total: requests.length,
            PENDING: 0,
            APPROVED: 0,
            REJECTED: 0,
            CANCELLED: 0,
            FULFILLED: 0,
        };

        requests.forEach((request) => {
            if (
                Object.hasOwn(counts, request.status) &&
                request.status !== "total"
            ) {
                counts[request.status] += 1;
            }
        });

        return STAT_CONFIG.map((stat) => ({
            ...stat,
            value: error ? null : counts[stat.key],
        }));

    }, [requests, error]);

    const filteredRequests = useMemo(() => {
        const searchTerm = search.trim().toLowerCase();
        return requests.filter((request) => {
            const matchesStatus = statusFilter === "ALL" || request.status === statusFilter;
            const matchesType = typeFilter === "ALL" || request.request_type === typeFilter;
            const searchableFields = [
                request.request_code,
                request.title,
                request.description,
                request.category_name,
                request.requester_name,
                request.requester_email,
                request.requester_employee_code,
                request.department_name,
                getRequestTypeLabel(
                    request.request_type
                ),
                REQUEST_STATUS_CONFIG[
                    request.status
                ]?.label,
            ];

            const matchesSearch = !searchTerm ||
                searchableFields.some((value) =>
                    String(value ?? "")
                        .toLowerCase()
                        .includes(searchTerm)
                );

            return (
                matchesStatus &&
                matchesType &&
                matchesSearch
            );
        });

    }, [
        requests,
        search,
        statusFilter,
        typeFilter,
    ]);

    const hasActiveFilters = Boolean(search.trim()) || statusFilter !== "ALL" || typeFilter !== "ALL";

    const handleResetFilters = () => {
        setSearch("");
        setStatusFilter("ALL");
        setTypeFilter("ALL");
    };


    const handleRefresh = async () => {
        const refreshed = await fetchRequests();
        if (refreshed) {
            toast.success( "Equipment requests refreshed.");
        } else {
            toast.error( "Failed to refresh equipment requests.");
        }
    };


    const showMutationFeedback = (result) => {
        if (!result.success) return;

        toast.success(result.message);
        if (result.refreshed === false) {
            toast.warning(
                "Operation completed, but the request list could not be refreshed."
            );
        }
    };


    const handleNewRequest = () => {
        setFormOpen(true);
    };

    const handleFormSubmit = async (payload) => {
        const result = await addRequest(payload);
        if (result.success) {
            showMutationFeedback(result);
            setFormOpen(false);
        }
        return result;
    };


    const handleViewRequest = (request) => {
        setSelectedRequestId(request.id);
        setDetailsOpen(true);
    };


    const handleApproveRequest = (request) => {
        if (!canApproveRequest(request)) return;
        setSelectedRequestId(request.id);
        setReviewMode("approve");
        setReviewOpen(true);
    };

    const handleRejectRequest = (request) => {
        if (!canRejectRequest(request)) return;
        setSelectedRequestId(request.id);
        setReviewMode("reject");
        setReviewOpen(true);
    };

    const handleReviewSubmit = async ( requestId, payload) => {
        const result = reviewMode === "approve"
            ? await approveRequest(
                requestId,
                payload
            )
            : await rejectRequest(
                requestId,
                payload
            );

        if (result.success) {
            showMutationFeedback(result);
            setReviewOpen(false);
            setSelectedRequestId(null);
        }
        return result;
    };


    const handleCancelRequest = (request) => {
        if (!canCancelRequest(request)) return;
        setSelectedRequestId(request.id);
        setCancelOpen(true);
    };


    const handleConfirmCancel = async () => {

        if (
            !selectedRequest ||
            submitting ||
            !canCancelRequest(selectedRequest)
        ) {return;}

        const result = await cancelRequest(
            selectedRequest.id
        );


        if (result.success) {

            showMutationFeedback(result);
            setCancelOpen(false);
            setSelectedRequestId(null);
        } else {
            toast.error(result.message);
        }
    };


    return (
        <div className="space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        {canViewAllRequests ? "Equipment Requests" : "My Equipment Requests"}
                    </h1>

                    <p className="text-sm text-muted-foreground">
                        {canViewAllRequests
                            ? "Manage, review and track equipment requests across the organization."
                            : "Submit equipment requests and track their approval status."}
                    </p>
                </div>

                <Button onClick={handleNewRequest} disabled={submitting}>
                    <Plus className="size-4" />
                    New Request
                </Button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">

                {loading && requests.length === 0 ? (
                    <StatisticsSkeleton />
                ) : (
                    statistics.map((stat) => (
                        <StatCard
                            key={stat.key}
                            label={stat.label}
                            value={stat.value}
                            description={stat.description}
                            icon={stat.icon}
                        />
                    ))
                )}
            </div>


            <Card>
                <CardHeader>
                    <CardTitle>
                        Request Directory
                    </CardTitle>

                    <CardDescription>
                        {canViewAllRequests
                            ? "View and manage equipment requests submitted by employees."
                            : "View your submitted equipment requests and their current status."}
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">


                    <div className="flex flex-col gap-3 xl:flex-row xl:items-center">

                        <div className="relative min-w-0 flex-1">
                            <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={search}
                                onChange={(event) =>
                                    setSearch(
                                        event.target.value
                                    )
                                }
                                placeholder="Search equipment requests..."
                                className="pl-9"
                                aria-label="Search equipment requests"
                            />

                        </div>
                        <div className="flex flex-wrap items-center gap-2">

                            <Select
                                items={STATUS_OPTIONS}
                                value={statusFilter}
                                onValueChange={(value) =>
                                    setStatusFilter(
                                        value ?? "ALL"
                                    )
                                }
                            >
                                <SelectTrigger
                                    className="w-full sm:w-40"
                                    aria-label="Filter by request status"
                                >
                                    <SelectValue
                                        placeholder="All Statuses"
                                    />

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


                            <Select
                                items={TYPE_OPTIONS}
                                value={typeFilter}
                                onValueChange={(value) =>
                                    setTypeFilter(
                                        value ?? "ALL"
                                    )
                                }
                            >
                                <SelectTrigger
                                    className="w-full sm:w-44"
                                    aria-label="Filter by request type"
                                >

                                    <SelectValue
                                        placeholder="All Types"
                                    />
                                </SelectTrigger>

                                <SelectContent>

                                    {TYPE_OPTIONS.map(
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
                                    variant="ghost"
                                    onClick={handleResetFilters}
                                >
                                    Reset Filters

                                </Button>
                            )}


                            <Button
                                variant="outline"
                                size="icon"
                                onClick={handleRefresh}
                                disabled={loading || submitting}
                                aria-label="Refresh equipment requests"
                                title="Refresh requests"
                            >

                                <RefreshCw
                                    className={
                                        loading
                                            ? "size-4 animate-spin"
                                            : "size-4"
                                    }
                                />
                            </Button>
                        </div>
                    </div>

                    {error && (

                        <div
                            role="alert"
                            className="flex flex-col gap-3 rounded-lg border border-destructive/30 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between"
                        >

                            <div className="flex items-start gap-3">
                                <AlertCircle className="mt-0.5 size-5 shrink-0 text-destructive" />
                                <div className="space-y-1">
                                    <p className="text-sm font-medium text-destructive">
                                        Unable to load equipment requests
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        {error}
                                    </p>
                                </div>
                            </div>


                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleRefresh}
                                disabled={loading || submitting}
                            >

                                Retry
                            </Button>
                        </div>

                    )}


                    {loading && requests.length === 0 ? (
                        <RequestTableSkeleton />
                    ) : !error ? (
                        <>
                            <div className="flex items-center justify-between gap-2">
                                <p className="text-sm text-muted-foreground">
                                    Showing {filteredRequests.length} of{" "}
                                    {requests.length} requests

                                </p>

                                {loading && (
                                    <span className="flex items-center gap-2 text-xs text-muted-foreground">
                                        <LoaderCircle className="size-3 animate-spin" />
                                        Refreshing...
                                    </span>
                                )}

                            </div>

                            {hasActiveFilters && filteredRequests.length === 0 ? (
                                <div className="flex min-h-48 flex-col items-center justify-center gap-3 rounded-lg border">
                                    <Search className="size-8 text-muted-foreground" />

                                    <p className="font-medium">

                                        No matching requests
                                    </p>
                                    <p className="text-sm text-muted-foreground">

                                        Try adjusting your search or filters.

                                    </p>

                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={handleResetFilters}
                                    >

                                        Reset Filters

                                    </Button>

                                </div>

                            ) : (

                                <EquipmentRequestTable
                                    requests={filteredRequests}
                                    canViewAllRequests={ canViewAllRequests}
                                    submitting={submitting}
                                    canApproveRequest={ canApproveRequest}
                                    canRejectRequest={ canRejectRequest}
                                    canCancelRequest={ canCancelRequest }
                                    onView={handleViewRequest}
                                    onApprove={handleApproveRequest}
                                    onReject={handleRejectRequest}
                                    onCancel={handleCancelRequest}

                                />

                            )}

                        </>

                    ) : null}

                </CardContent>

            </Card>

            {formOpen && (
                <EquipmentRequestForm
                    open={formOpen}
                    onOpenChange={setFormOpen}
                    categories={categories}
                    categoriesLoading={categoriesLoading}
                    categoriesError={categoriesError}
                    onRetryCategories={fetchCategories}
                    submitting={submitting}
                    onSubmit={handleFormSubmit}
                />
            )}

            {detailsOpen && selectedRequest && (
                <EquipmentRequestDetailsDialog
                    open={detailsOpen}
                    onOpenChange={(nextOpen) => {
                        setDetailsOpen(nextOpen);
                        if (!nextOpen) {
                            setSelectedRequestId(null);
                            }
                    }}
                    request={selectedRequest}
                />

            )}

            {reviewOpen && selectedRequest && (
                <EquipmentRequestReviewDialog
                    key={`${selectedRequest.id}-${reviewMode}`}
                    open={reviewOpen}
                    onOpenChange={(nextOpen) => {
                        if (submitting) return;
                        setReviewOpen(nextOpen);
                        if (!nextOpen) {
                            setSelectedRequestId(null);
                        }
                    }}

                    request={selectedRequest}
                    mode={reviewMode}
                    submitting={submitting}
                    onSubmit={handleReviewSubmit}

                />

            )}


            {cancelOpen && selectedRequest && (
                <Dialog
                    open={cancelOpen}
                    onOpenChange={(nextOpen) => {
                        if (submitting) return;

                        setCancelOpen(nextOpen);
                        if (!nextOpen) {
                            setSelectedRequestId(null);
                        }
                    }}

                >

                    <DialogContent
                        className="sm:max-w-md"
                        showCloseButton={!submitting}
                    >

                        <DialogHeader>
                            <div className="mb-2 flex size-11 items-center justify-center rounded-full bg-destructive/10">
                                <Ban className="size-6 text-destructive" />

                            </div>

                            <DialogTitle>
                                Cancel Equipment Request?
                            </DialogTitle>


                            <DialogDescription>
                                Are you sure you want to cancel
                                this equipment request?
                                This action cannot be undone.

                            </DialogDescription>
                        </DialogHeader>


                        <div className="space-y-2 rounded-lg border bg-muted/40 p-3">
                            <p className="break-words text-sm font-medium">
                                {selectedRequest.title}
                            </p>

                            <p className="break-all font-mono text-xs text-muted-foreground">
                                {selectedRequest.request_code}
                            </p>

                        </div>


                        {!canCancelRequest(selectedRequest) && (
                            <p className="text-sm text-destructive">
                                This request is no longer eligible
                                for cancellation.

                            </p>

                        )}


                        <DialogFooter>

                            <Button
                                variant="outline"
                                disabled={submitting}
                                onClick={() => {
                                    setCancelOpen(false);
                                    setSelectedRequestId(null);
                                }}
                            >

                                Keep Request

                            </Button>


                            <Button
                                variant="destructive"
                                onClick={handleConfirmCancel}
                                disabled={
                                    submitting ||
                                    !canCancelRequest(
                                        selectedRequest
                                    )
                                }
                            >

                                {submitting && (

                                    <LoaderCircle className="size-4 animate-spin" />

                                )}

                                {submitting
                                    ? "Cancelling..."
                                    : "Cancel Request"}

                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </div>
    );
};


export default EquipmentRequestsPage;