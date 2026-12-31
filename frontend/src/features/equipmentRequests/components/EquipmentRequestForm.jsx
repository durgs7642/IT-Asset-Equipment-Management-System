import { useId, useState } from "react";
import { Info, LoaderCircle } from "lucide-react";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog.jsx";

import {
    Select,
    SelectTrigger,
    SelectValue,
    SelectContent,
    SelectItem,
} from "@/components/ui/select.jsx";

import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Textarea } from "@/components/ui/textarea.jsx";


const MAX_TITLE_LENGTH = 160;
const MAX_DESCRIPTION_LENGTH = 2000;
const MAX_QUANTITY = 100;


const REQUEST_TYPE_OPTIONS = [
    {
        value: "NEW_EQUIPMENT",
        label: "New Equipment",
    },
    {
        value: "ACCESSORY",
        label: "Accessory",
    },
    {
        value: "REPLACEMENT",
        label: "Replacement (Coming soon)",
        disabled: true,
    },
];


const INITIAL_VALUES = {
    request_type: "NEW_EQUIPMENT",
    category_id: "",
    title: "",
    description: "",
    quantity: "1",
};


const validateForm = (values, categories) => {

    const errors = {};
    const validRequestType = REQUEST_TYPE_OPTIONS.some(
        (option) => option.value === values.request_type && !option.disabled
    );

    if (!validRequestType) {
        errors.request_type = "Select a valid request type.";
    }


    if (!values.category_id) {
        errors.category_id = "Asset category is required.";
    } else if (
        !categories.some(
            (category) => category.id === values.category_id
        )
    ) {
        errors.category_id = "Select an available asset category.";
    }


    const title = values.title.trim();

    if (!title) {
        errors.title = "Request title is required.";
    } else if (title.length > MAX_TITLE_LENGTH) {
        errors.title = "Title cannot exceed 160 characters.";
    }


    const description = values.description.trim();

    if (!description) {
        errors.description = "Description is required.";
    } else if (
        description.length > MAX_DESCRIPTION_LENGTH
    ) {
        errors.description = "Description cannot exceed 2000 characters.";
    }


    const quantity = Number(values.quantity);

    if (
        !values.quantity.trim() ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > MAX_QUANTITY
    ) {
        errors.quantity = "Quantity must be an integer between 1 and 100.";
    }

    return errors;
};


const EquipmentRequestForm = ({
    open,
    onOpenChange,
    categories = [],
    categoriesLoading = false,
    categoriesError = "",
    onRetryCategories,
    submitting = false,
    onSubmit,
}) => {

    const formId = useId();
    const [values, setValues] = useState({ ...INITIAL_VALUES,});
    const [fieldErrors, setFieldErrors] = useState({});
    const [submitError, setSubmitError] = useState("");


    const categoryOptions = categories.map(
        (category) => ({
            value: category.id,
            label: category.name,
        })
    );


    const categoriesUnavailable = categoriesLoading || Boolean(categoriesError) || categories.length === 0;


    const handleFieldChange = (field, value) => {

        setValues((previous) => ({
            ...previous,
            [field]: value,
        }));

        setFieldErrors((previous) => ({
            ...previous,
            [field]: undefined,
        }));

        setSubmitError("");
    };


    const handleOpenChange = (nextOpen) => {
        if (submitting) return;
        onOpenChange(nextOpen);
    };


    const handleSubmit = async (event) => {
        event.preventDefault();

        if (submitting || categoriesUnavailable) {
            return;
        }

        setFieldErrors({});
        setSubmitError("");

        const validationErrors = validateForm(
            values,
            categories
        );

        if (Object.keys(validationErrors).length > 0) {
            setFieldErrors(validationErrors);
            return;
        }


        const payload = {
            request_type: values.request_type,
            category_id: values.category_id,
            title: values.title.trim(),
            description: values.description.trim(),
            quantity: Number(values.quantity),
        };

        try {
            const result = await onSubmit(payload);
            if (!result.success) {
                const backendErrors = Object.fromEntries(
                    Object.entries(result.errors || {}).map(
                        ([field, messages]) => [
                            field,
                            Array.isArray(messages)
                                ? messages.join(" ")
                                : messages,
                        ]
                    )
                );

                setFieldErrors(backendErrors);
                setSubmitError(
                    result.message ||
                    "Failed to submit equipment request."
                );
            }

        } catch {
            setSubmitError(
                "An unexpected error occurred. Please try again."
            );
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
                    <DialogTitle>
                        New Equipment Request
                    </DialogTitle>

                    <DialogDescription>
                        Submit a request for equipment or
                        accessories required for your work.
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-4"
                    noValidate
                    aria-busy={submitting}
                >

                    <div className="space-y-2">

                        <Label htmlFor={`${formId}-type`}>
                            Request type *
                        </Label>

                        <Select
                            items={REQUEST_TYPE_OPTIONS}
                            value={values.request_type}
                            onValueChange={(value) =>
                                handleFieldChange( "request_type", value ?? ""
                                )
                            }
                            disabled={submitting}
                        >

                            <SelectTrigger
                                id={`${formId}-type`}
                                className="w-full"
                                aria-invalid={Boolean( fieldErrors.request_type)}
                                aria-describedby={
                                    fieldErrors.request_type
                                        ? `${formId}-type-error`
                                        : undefined
                                }
                            >

                                <SelectValue
                                    placeholder="Select request type"
                                />

                            </SelectTrigger>

                            <SelectContent>

                                {REQUEST_TYPE_OPTIONS.map(
                                    (option) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                            disabled={option.disabled}
                                        >
                                            {option.label}
                                        </SelectItem>

                                    )
                                )}

                            </SelectContent>

                        </Select>

                        {fieldErrors.request_type && (
                            <p
                                id={`${formId}-type-error`}
                                className="text-sm text-destructive"
                            >
                                {fieldErrors.request_type}
                            </p>

                        )}

                    </div>

                    <div className="space-y-2">
                        <Label htmlFor={`${formId}-category`}>
                            Asset category *
                        </Label>

                        <Select
                            items={categoryOptions}
                            value={values.category_id}
                            onValueChange={(value) =>
                                handleFieldChange( "category_id", value ?? ""
                                )
                            }
                            disabled={ submitting || categoriesUnavailable}
                        >

                            <SelectTrigger
                                id={`${formId}-category`}
                                className="w-full"
                                aria-invalid={Boolean(
                                    fieldErrors.category_id
                                )}
                                aria-describedby={
                                    fieldErrors.category_id
                                        ? `${formId}-category-error`
                                        : undefined
                                }
                            >

                                <SelectValue
                                    placeholder={
                                        categoriesLoading ? "Loading categories..." : "Select asset category"
                                    }
                                />

                            </SelectTrigger>

                            <SelectContent>

                                {categoryOptions.map(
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


                        {fieldErrors.category_id && (

                            <p
                                id={`${formId}-category-error`}
                                className="text-sm text-destructive"
                            >
                                {fieldErrors.category_id}
                            </p>

                        )}


                        {categoriesError && (

                            <div
                                role="alert"
                                className="space-y-2"
                            >
                                <p className="text-sm text-destructive">
                                    {categoriesError}
                                </p>

                                {onRetryCategories && (

                                    <Button
                                        type="button"
                                        variant="outline"
                                        size="sm"
                                        disabled={
                                            submitting ||
                                            categoriesLoading
                                        }
                                        onClick={onRetryCategories}
                                    >
                                        Retry loading categories
                                    </Button>

                                )}

                            </div>
                        )}


                        {!categoriesLoading &&
                            !categoriesError &&
                            categories.length === 0 && (

                                <p className="text-sm text-muted-foreground">
                                    No active asset categories
                                    are available.
                                </p>

                            )}

                    </div>

                    <div className="space-y-2">

                        <Label htmlFor={`${formId}-title`}>
                            Request title *
                        </Label>

                        <Input
                            id={`${formId}-title`}
                            name="title"
                            value={values.title}
                            onChange={(event) =>
                                handleFieldChange(
                                    "title",
                                    event.target.value
                                )
                            }
                            placeholder="e.g. Laptop required for development"
                            maxLength={MAX_TITLE_LENGTH}
                            disabled={submitting}
                            required
                            aria-invalid={Boolean(
                                fieldErrors.title
                            )}
                            aria-describedby={
                                fieldErrors.title ? `${formId}-title-error` : undefined
                            }
                        />

                        {fieldErrors.title && (
                            <p
                                id={`${formId}-title-error`}
                                className="text-sm text-destructive"
                            >
                                {fieldErrors.title}
                            </p>

                        )}

                    </div>

                    <div className="space-y-2">

                        <Label htmlFor={`${formId}-quantity`}>
                            Quantity *
                        </Label>
                        <Input
                            id={`${formId}-quantity`}
                            name="quantity"
                            type="number"
                            min={1}
                            max={MAX_QUANTITY}
                            step={1}
                            value={values.quantity}
                            onChange={(event) =>
                                handleFieldChange(
                                    "quantity",
                                    event.target.value
                                )
                            }
                            disabled={submitting}
                            required
                            aria-invalid={Boolean(
                                fieldErrors.quantity
                            )}
                            aria-describedby={
                                fieldErrors.quantity ? `${formId}-quantity-error` : undefined
                            }
                        />

                        {fieldErrors.quantity && (

                            <p
                                id={`${formId}-quantity-error`}
                                className="text-sm text-destructive"
                            >
                                {fieldErrors.quantity}
                            </p>

                        )}

                    </div>


                    <div className="space-y-2">

                        <Label htmlFor={`${formId}-description`}>
                            Description *
                        </Label>

                        <Textarea
                            id={`${formId}-description`}
                            name="description"
                            value={values.description}
                            onChange={(event) =>
                                handleFieldChange(
                                    "description",
                                    event.target.value
                                )
                            }
                            placeholder="Describe your equipment requirements and reason for requesting..."
                            maxLength={MAX_DESCRIPTION_LENGTH}
                            rows={4}
                            className="resize-y"
                            disabled={submitting}
                            required
                            aria-invalid={Boolean(
                                fieldErrors.description
                            )}
                            aria-describedby={
                                `${formId}-description-hint` +
                                (
                                    fieldErrors.description
                                        ? ` ${formId}-description-error`
                                        : ""
                                )
                            }
                        />

                        <div className="flex items-center justify-between">

                            <p
                                id={`${formId}-description-hint`}
                                className="text-xs text-muted-foreground"
                            >
                                Explain why you need this equipment.
                            </p>

                            <span className="text-xs tabular-nums text-muted-foreground">
                                {values.description.length}/
                                {MAX_DESCRIPTION_LENGTH}
                            </span>

                        </div>

                        {fieldErrors.description && (
                            <p
                                id={`${formId}-description-error`}
                                className="text-sm text-destructive"
                            >
                                {fieldErrors.description}
                            </p>
                        )}

                    </div>

                    <div className="flex items-start gap-3 rounded-lg border bg-muted/50 p-3">

                        <Info
                            className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                            aria-hidden="true"
                        />

                        <p className="text-xs leading-relaxed text-muted-foreground">
                            Your request will be submitted
                            for review. Approval does not
                            automatically allocate equipment.
                        </p>

                    </div>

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
                            disabled={
                                submitting ||
                                categoriesUnavailable
                            }
                        >

                            {submitting && (

                                <LoaderCircle
                                    className="size-4 animate-spin"
                                    aria-hidden="true"
                                />

                            )}

                            {submitting ? "Submitting..." : "Submit Request"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};


export default EquipmentRequestForm;