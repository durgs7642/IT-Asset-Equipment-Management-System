import {
    ClipboardList,
    ClipboardCheck,
    UserRound,
    Clock,
    Info,
    Package,
} from "lucide-react";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog.jsx";

import { Button } from "@/components/ui/button.jsx";

import EquipmentRequestStatusBadge from "./EquipmentRequestStatusBadge.jsx";

import {
    getRequestTypeLabel,
    formatDateTime,
} from "../utils/equipmentRequestUtils.js";


const DetailField = ({
    label,
    value,
    className = "",
}) => {

    return (
        <div className={`min-w-0 space-y-1 ${className}`}>
            <p className="text-xs text-muted-foreground">
                {label}
            </p>
            <p className="break-words text-sm font-medium">
                {value ?? "—"}
            </p>
        </div>
    );
};

const DetailSection = ({
    icon: Icon,
    title,
    children,
}) => {

    return (

        <section className="space-y-4 border-t pt-4">
            <div className="flex items-center gap-2">
                <Icon
                    className="size-4 text-muted-foreground"
                    aria-hidden="true"
                />
                <h3 className="text-sm font-semibold">
                    {title}
                </h3>
            </div>
            {children}

        </section>

    );
};


const REQUEST_STATUS_MESSAGES = {

    PENDING: "This request is waiting for review.",
    APPROVED: "This request has been approved and is awaiting fulfillment.",
    REJECTED: "This request has been rejected.",
    CANCELLED: "This request has been cancelled by the requester.",
    FULFILLED: "This equipment request has been fulfilled.",
};


const EquipmentRequestDetailsDialog = ({
    open,
    onOpenChange,
    request,
}) => {

    if (!request) return null;
    const hasReviewInformation = [
        "APPROVED",
        "REJECTED",
        "FULFILLED",
    ].includes(request.status);


    const isReplacementRequest = request.request_type === "REPLACEMENT";

    const statusMessage = REQUEST_STATUS_MESSAGES[request.status];

    return (
        <Dialog open={open} onOpenChange={onOpenChange}
        >
            <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>
                        Equipment Request Details
                    </DialogTitle>

                    <DialogDescription>
                        View equipment request information
                        and review details.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-5">
                    <div className="space-y-3">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="min-w-0 flex-1 space-y-1">
                                <p className="text-xs text-muted-foreground">
                                    Request code
                                </p>
                                <p className="break-all font-mono text-xs font-medium">
                                    {request.request_code}
                                </p>
                            </div>
                            <EquipmentRequestStatusBadge
                                status={request.status}
                            />
                        </div>

                        <h2 className="break-words text-lg font-semibold">
                            {request.title}
                        </h2>

                        {statusMessage && (
                            <div className="flex items-start gap-2 rounded-lg border bg-muted/40 p-3">
                                <Info
                                    className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                                    aria-hidden="true"
                                />

                                <p className="text-xs leading-relaxed text-muted-foreground">
                                    {statusMessage}
                                </p>
                            </div>
                        )}
                    </div>

                    <DetailSection icon={ClipboardList} title="Request Information" >
                        <div className="grid grid-cols-1 gap-4 rounded-lg bg-muted/40 p-4 sm:grid-cols-2">

                            <DetailField
                                label="Request type"
                                value={getRequestTypeLabel(
                                    request.request_type
                                )}
                            />

                            <DetailField
                                label="Asset category"
                                value={request.category_name}
                            />

                            <DetailField
                                label="Quantity"
                                value={request.quantity}
                            />

                            <DetailField
                                label="Requested on"
                                value={formatDateTime(
                                    request.created_at
                                )}
                            />

                        </div>
                        <div className="space-y-2">
                            <p className="text-sm font-medium">
                                Description
                            </p>

                            <div className="whitespace-pre-wrap break-words rounded-lg border p-3 text-sm leading-relaxed">
                                {request.description || "—"}

                            </div>
                        </div>
                    </DetailSection>

                    <DetailSection
                        icon={UserRound}
                        title="Requester Information"
                    >

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            <DetailField
                                label="Employee name"
                                value={request.requester_name}
                            />

                            <DetailField
                                label="Employee code"
                                value={request.requester_employee_code}
                            />

                            <DetailField
                                label="Email address"
                                value={request.requester_email}
                            />

                            <DetailField
                                label="Department"
                                value={request.department_name}
                            />

                        </div>

                    </DetailSection>

                    {isReplacementRequest && (
                        <DetailSection icon={Package} title="Replacement Asset"
                        >
                            <div className="grid grid-cols-1 gap-4 rounded-lg border p-4 sm:grid-cols-2">
                                <DetailField
                                    label="Asset code"
                                    value={request.replacement_asset_code}
                                />

                                <DetailField
                                    label="Asset name"
                                    value={request.replacement_asset_name}
                                />
                            </div>
                        </DetailSection>
                    )}

                    <DetailSection
                        icon={ClipboardCheck}
                        title="Review Information"
                    >

                        {hasReviewInformation ? (
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                    <DetailField
                                        label="Reviewed by"
                                        value={request.reviewer_name}
                                    />

                                    <DetailField
                                        label="Reviewed on"
                                        value={formatDateTime(
                                            request.reviewed_at
                                        )}
                                    />
                                </div>


                                <div className="space-y-2">
                                    <p className="text-sm font-medium">
                                        {request.status === "REJECTED" ? "Rejection reason" : "Review notes"}
                                    </p>

                                    <div
                                        className={
                                            request.status === "REJECTED"
                                                ? "whitespace-pre-wrap break-words rounded-lg border border-destructive/20 bg-destructive/5 p-3 text-sm leading-relaxed"
                                                : "whitespace-pre-wrap break-words rounded-lg border bg-muted/40 p-3 text-sm leading-relaxed"
                                        }
                                    >

                                        {request.review_notes || "No review notes provided."}
                                    </div>
                                </div>
                            </div>

                        ) : (

                            <p className="rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">
                                {request.status === "CANCELLED"
                                    ? "This request was cancelled before review."
                                    : "This request has not been reviewed yet."}

                            </p>
                        )}

                    </DetailSection>

                    <DetailSection icon={Clock} title="Record Information">
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                            <DetailField
                                label="Created at"
                                value={formatDateTime(
                                    request.created_at
                                )}
                            />

                            <DetailField
                                label="Last updated"
                                value={formatDateTime(
                                    request.updated_at
                                )}
                            />
                        </div>
                    </DetailSection>
                </div>


                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        Close
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default EquipmentRequestDetailsDialog;