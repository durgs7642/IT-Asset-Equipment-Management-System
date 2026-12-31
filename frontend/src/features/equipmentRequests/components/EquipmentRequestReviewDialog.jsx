import { useId, useState } from "react";

import {
    CheckCircle2,
    XCircle,
    Info,
    LoaderCircle,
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
import { Label } from "@/components/ui/label.jsx";
import { Textarea } from "@/components/ui/textarea.jsx";

import EquipmentRequestStatusBadge from "./EquipmentRequestStatusBadge.jsx";

import { getRequestTypeLabel,} from "../utils/equipmentRequestUtils.js";


const MAX_REVIEW_NOTES_LENGTH = 1000;

const REVIEW_CONFIG = {

    approve: {
        title: "Approve Equipment Request",
        description: "Review and approve this equipment request.",
        notesLabel: "Approval notes (optional)",
        placeholder: "Enter approval notes...",
        submitLabel: "Approve Request",
        submittingLabel: "Approving...",
        information: "Approval does not automatically allocate equipment. Allocation will be handled separately.",
        icon: CheckCircle2,
        iconClassName: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        buttonVariant: "default",
    },

    reject: {
        title: "Reject Equipment Request",
        description: "Provide a reason for rejecting this equipment request.",
        notesLabel: "Rejection reason *",
        placeholder: "Explain why this request is being rejected...",
        submitLabel: "Reject Request",
        submittingLabel: "Rejecting...",
        information: "The requester will be able to view the rejection reason.",
        icon: XCircle,
        iconClassName: "bg-destructive/10 text-destructive",
        buttonVariant: "destructive",
    },
};


const SummaryField = ({ label, value }) => {

    return (
        <div className="min-w-0 space-y-1">
            <p className="text-xs text-muted-foreground">
                {label}
            </p>

            <p className="break-words text-sm font-medium">
                {value ?? "—"}
            </p>
        </div>
    );
};


const EquipmentRequestReviewDialog = ({
    open,
    onOpenChange,
    request,
    mode = "approve",
    submitting = false,
    onSubmit,
}) => {

    const formId = useId();
    const [reviewNotes, setReviewNotes] = useState("");
    const [fieldError, setFieldError] = useState("");
    const [submitError, setSubmitError] = useState("");
    const config = REVIEW_CONFIG[mode];
    const isRejectMode = mode === "reject";
    const isPending = request?.status === "PENDING";


    if (!request || !config) return null;
    const ReviewIcon = config.icon;

    const handleNotesChange = (event) => {
        setReviewNotes(event.target.value);
        setFieldError("");
        setSubmitError("");
    };


    const handleOpenChange = (nextOpen) => {
        if (submitting) return;
        onOpenChange(nextOpen);
    };


    const validateReview = () => {
        const notes = reviewNotes.trim();
        if (isRejectMode && !notes) {
            return "Rejection reason is required.";
        }

        if (notes.length > MAX_REVIEW_NOTES_LENGTH) {
            return "Review notes cannot exceed 1000 characters.";
        }

        return "";
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (submitting || !isPending) return;
        setFieldError("");
        setSubmitError("");

        const validationError = validateReview();
        if (validationError) {
            setFieldError(validationError);
            return;
        }


        const notes = reviewNotes.trim();
        const payload = {
            review_notes: notes || null,
        };

        try {
            const result = await onSubmit(
                request.id,
                payload
            );
            if (!result.success) {
                const notesErrors = result.errors?.review_notes;

                if (notesErrors) {
                    setFieldError( Array.isArray(notesErrors) ? notesErrors.join(" ") : notesErrors);
                }


                setSubmitError(
                    result.message ||
                    "Failed to review equipment request."
                );
            }

        } catch {
            setSubmitError( "An unexpected error occurred. Please try again.");
        }
    };


    return (

        <Dialog
            open={open}
            onOpenChange={handleOpenChange}
        >

            <DialogContent
                className="max-h-[90dvh] overflow-y-auto sm:max-w-lg"
                showCloseButton={!submitting}
            >

                <DialogHeader>

                    <div
                        className={`mb-2 flex size-11 items-center justify-center rounded-full ${config.iconClassName}`}
                    >
                        <ReviewIcon
                            className="size-6"
                            aria-hidden="true"
                        />

                    </div>
                    <DialogTitle>
                        {config.title}
                    </DialogTitle>

                    <DialogDescription>
                        {config.description}
                    </DialogDescription>

                </DialogHeader>


                <form
                    onSubmit={handleSubmit}
                    className="space-y-4"
                    noValidate
                    aria-busy={submitting}
                >
                    <div className="space-y-4 rounded-lg border bg-muted/30 p-4">
                        <div className="space-y-2">
                            <div className="flex flex-wrap items-start justify-between gap-2">
                                <p className="min-w-0 break-words text-sm font-semibold">
                                    {request.title}
                                </p>
                                <EquipmentRequestStatusBadge
                                    status={request.status}
                                />

                            </div>

                            <p className="break-all font-mono text-xs text-muted-foreground">
                                {request.request_code}
                            </p>

                        </div>


                        <div className="grid grid-cols-1 gap-4 border-t pt-3 sm:grid-cols-2">
                            <SummaryField
                                label="Requested by"
                                value={request.requester_name}
                            />

                            <SummaryField
                                label="Asset category"
                                value={request.category_name}
                            />

                            <SummaryField
                                label="Request type"
                                value={getRequestTypeLabel(
                                    request.request_type
                                )}
                            />

                            <SummaryField
                                label="Quantity"
                                value={request.quantity}
                            />

                        </div>

                    </div>

                    <div className="space-y-2">
                        <Label htmlFor={`${formId}-notes`}>
                            {config.notesLabel}
                        </Label>

                        <Textarea
                            id={`${formId}-notes`}
                            name="review_notes"
                            value={reviewNotes}
                            onChange={handleNotesChange}
                            placeholder={config.placeholder}
                            maxLength={MAX_REVIEW_NOTES_LENGTH}
                            rows={4}
                            className="resize-y"
                            disabled={submitting || !isPending}
                            required={isRejectMode}
                            aria-invalid={Boolean(fieldError)}
                            aria-describedby={
                                `${formId}-notes-hint` +
                                (
                                    fieldError
                                        ? ` ${formId}-notes-error`
                                        : ""
                                )
                            }
                        />


                        <div className="flex items-center justify-between gap-2">
                            <p
                                id={`${formId}-notes-hint`}
                                className="text-xs text-muted-foreground"
                            >
                                {isRejectMode
                                    ? "A rejection reason is mandatory."
                                    : "You may provide additional information."}

                            </p>


                            <span className="shrink-0 text-xs tabular-nums text-muted-foreground">
                                {reviewNotes.length}/
                                {MAX_REVIEW_NOTES_LENGTH}
                            </span>
                        </div>

                        {fieldError && (
                            <p
                                id={`${formId}-notes-error`}
                                className="text-sm text-destructive"
                            >
                                {fieldError}

                            </p>
                        )}
                    </div>

                    <div className="flex items-start gap-3 rounded-lg border bg-muted/40 p-3">
                        <Info
                            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                        />
                        <p className="text-xs leading-relaxed text-muted-foreground">
                            {config.information}
                        </p>

                    </div>

                    {!isPending && (

                        <div
                            role="alert"
                            className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3"
                        >

                            <p className="text-sm text-amber-700 dark:text-amber-400">

                                Only pending equipment requests
                                can be reviewed.

                            </p>
                        </div>
                    )}


                    {submitError && (
                        <div
                            role="alert"
                            className="rounded-lg border border-destructive/30 bg-destructive/5 p-3"
                        >
                            <p className="text-sm text-destructive">
                                {submitError}
                            </p>

                        </div>

                    )}


                    <DialogFooter>

                        <Button
                            type="button"
                            variant="outline"
                            disabled={submitting}
                            onClick={() =>
                                handleOpenChange(false)
                            }
                        >

                            Cancel

                        </Button>

                        <Button
                            type="submit"
                            variant={config.buttonVariant}
                            disabled={submitting || !isPending}
                        >

                            {submitting && (
                                <LoaderCircle
                                    className="size-4 animate-spin"
                                    aria-hidden="true"
                                />

                            )}

                            {submitting
                                ? config.submittingLabel
                                : config.submitLabel}

                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};


export default EquipmentRequestReviewDialog;