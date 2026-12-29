import { useId, useState } from "react";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Button } from "@/components/ui/button.jsx";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select.jsx";

import {
    ASSET_CONDITION_LABELS,
    getDateOnly,
    getTodayDate,
} from "../utils/assetUtils.js";


const CONDITION_OPTIONS = Object.entries(ASSET_CONDITION_LABELS).map(([value, label]) => ({
    value,
    label,
}));


const getInitialFormData = (asset) => ({
    asset_code: asset?.asset_code ?? "",
    serial_number: asset?.serial_number ?? "",
    name: asset?.name ?? "",
    category_id: asset?.category_id ?? "",
    brand: asset?.brand ?? "",
    model: asset?.model ?? "",

    description: asset?.description ?? "",
    purchase_date: getDateOnly( asset?.purchase_date),

    warranty_expiry_date: getDateOnly( asset?.warranty_expiry_date),
    condition: asset?.condition ?? "NEW",
});



const validateForm = (formData) => {

    const errors = {};
    const assetCode = formData.asset_code.trim();
    const serialNumber = formData.serial_number.trim();
    const name = formData.name.trim();


    if (!assetCode) {
        errors.asset_code = "Asset code is required.";
    } else if (assetCode.length > 50) {
        errors.asset_code = "Asset code must not exceed 50 characters.";
    }

    if (!serialNumber) {
        errors.serial_number = "Serial number is required.";
    } else if (serialNumber.length > 150) {
        errors.serial_number = "Serial number must not exceed 150 characters.";
    }

    if (!name) {
        errors.name = "Asset name is required.";
    } else if (name.length > 160) {

        errors.name = "Asset name must not exceed 160 characters.";
    }


    if (!formData.category_id) {

        errors.category_id = "Please select an asset category.";
    }

    if (formData.brand.trim().length > 100) {

        errors.brand = "Brand must not exceed 100 characters.";
    }


    if (formData.model.trim().length > 150) {

        errors.model = "Model must not exceed 150 characters.";
    }



    if (!formData.purchase_date) {

        errors.purchase_date = "Purchase date is required.";

    } else if ( formData.purchase_date > getTodayDate()) {

        errors.purchase_date = "Purchase date cannot be in the future.";
    }


    if (
        formData.warranty_expiry_date &&
        formData.purchase_date &&
        formData.warranty_expiry_date <
        formData.purchase_date
    ) {

        errors.warranty_expiry_date = "Warranty expiry date cannot be before purchase date.";
    }


    if (
        !CONDITION_OPTIONS.some(
            (option) => option.value === formData.condition
        )
    ) {

        errors.condition = "Please select a valid asset condition.";
    }

    return errors;
};


const buildAssetPayload = (formData) => ({

    asset_code: formData.asset_code.trim(),
    serial_number: formData.serial_number.trim(),
    name: formData.name.trim(),
    category_id: formData.category_id,
    brand: formData.brand.trim() || null,
    model: formData.model.trim() || null,
    description: formData.description.trim() || null,
    purchase_date: formData.purchase_date,

    warranty_expiry_date: formData.warranty_expiry_date || null,
    condition: formData.condition,
});


const FieldError = ({ message, id }) => {
    if (!message) return null;
    return (
        <p
            id={id}
            className="text-xs text-destructive"
        >
            {message}
        </p>

    );
};


const AssetForm = ({
    open,
    onOpenChange,
    asset = null,
    categories = [],
    submitting = false,
    onSubmit,
}) => {

    const formId = useId();
    const isEditing = Boolean(asset);

    const [formData, setFormData] = useState(
        () => getInitialFormData(asset)
    );

    const [errors, setErrors] = useState({});
    const [submitError, setSubmitError] = useState("");


    const categoryOptions = categories.map(
        (category) => ({
            value: category.id,
            label: category.name,
        })
    );

    if (
        isEditing &&
        asset.category_id &&
        asset.category_is_active === false &&
        !categoryOptions.some(
            (category) =>
                category.value === asset.category_id
        )
    ) {

        categoryOptions.push({
            value: asset.category_id,

            label: `${asset.category_name || "Current category"} (Inactive)`,
        });
    }

    const handleFieldChange = (field, value) => {

        setFormData((previous) => ({
            ...previous,
            [field]: value,
        }));

        setErrors((previous) => ({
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
        if (submitting) return;

        setSubmitError("");
        const validationErrors = validateForm(formData);


        if (
            formData.category_id &&
            !categoryOptions.some(
                (category) =>
                    category.value === formData.category_id
            )
        ) {

            validationErrors.category_id = "Please select a valid asset category.";
        }


        setErrors(validationErrors);
        if (Object.keys(validationErrors).length > 0) {
            return;
        }


        const payload = buildAssetPayload(formData);
        const result = await onSubmit(payload);


        if (!result.success) {
              const backendErrors = Object.fromEntries(
                    Object.entries(
                    result.errors || {}
                ).map(([field, messages]) => [
                  field,

                    Array.isArray(messages) ? messages[0] : messages,
                ])
            );

            setErrors(backendErrors);

            setSubmitError( result.message || "Unable to save asset details."
            );
        }
    };


    return (

        <Dialog
            open={open}
            onOpenChange={handleOpenChange}
        >

            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>
                        {
                            isEditing ? "Edit Asset" : "Register Asset"
                        }
                    </DialogTitle>
                    <DialogDescription>
                        {
                            isEditing
                                ? "Update the existing asset information."
                                : "Register a new IT asset in the inventory."
                        }
                    </DialogDescription>
                </DialogHeader>


                <form
                    onSubmit={handleSubmit}
                    noValidate
                    aria-busy={submitting}
                    className="space-y-6"
                >

                    <section className="space-y-4">

                        <h3 className="text-sm font-semibold">
                            Asset Identification
                        </h3>

                        <div className="grid gap-4 sm:grid-cols-2">


                            <div className="space-y-2">

                                <Label htmlFor={`${formId}-asset-code`}>
                                    Asset Code *
                                </Label>

                                <Input
                                    id={`${formId}-asset-code`}
                                    value={formData.asset_code}
                                    onChange={(event) =>
                                        handleFieldChange(
                                            "asset_code",
                                            event.target.value
                                        )
                                    }
                                    placeholder="AST-LAP-0001"
                                    maxLength={50}
                                    disabled={submitting}
                                    aria-invalid={Boolean(errors.asset_code)}
                                    aria-describedby={
                                        errors.asset_code ? `${formId}-asset-code-error` : undefined
                                    }
                                    required
                                />

                                <FieldError
                                    id={`${formId}-asset-code-error`}
                                    message={errors.asset_code}
                                />

                            </div>

                            <div className="space-y-2">

                                <Label htmlFor={`${formId}-serial-number`}>
                                    Serial Number *
                                </Label>

                                <Input
                                    id={`${formId}-serial-number`}
                                    value={formData.serial_number}
                                    onChange={(event) =>
                                        handleFieldChange(
                                            "serial_number",
                                            event.target.value
                                        )
                                    }
                                    placeholder="DELL-SN-0001"
                                    maxLength={150}
                                    disabled={submitting}
                                    aria-invalid={Boolean(errors.serial_number)}
                                    aria-describedby={
                                        errors.serial_number ? `${formId}-serial-number-error` : undefined
                                    }
                                    required
                                />

                                <FieldError
                                    id={`${formId}-serial-number-error`}
                                    message={errors.serial_number}
                                />

                            </div>


                            <div className="space-y-2 sm:col-span-2">
                                <Label htmlFor={`${formId}-name`}>
                                    Asset Name *
                                </Label>

                                <Input
                                    id={`${formId}-name`}
                                    value={formData.name}
                                    onChange={(event) =>
                                        handleFieldChange(
                                            "name",
                                            event.target.value
                                        )
                                    }
                                    placeholder="Dell Latitude 5440"
                                    maxLength={160}
                                    disabled={submitting}
                                    aria-invalid={Boolean(errors.name)}
                                    aria-describedby={
                                        errors.name ? `${formId}-name-error` : undefined
                                    }
                                    required
                                />

                                <FieldError id={`${formId}-name-error`} message={errors.name}/>

                            </div>

                            <div className="space-y-2 sm:col-span-2">
                                <Label htmlFor={`${formId}-category`}>
                                    Category *
                                </Label>

                                <Select
                                    items={categoryOptions}
                                    value={formData.category_id || null}
                                    onValueChange={(value) =>
                                        handleFieldChange( "category_id", value ?? "")
                                    }
                                    disabled={submitting}
                                >

                                    <SelectTrigger
                                        id={`${formId}-category`}
                                        className="w-full"
                                        aria-invalid={Boolean(errors.category_id)}
                                        aria-describedby={
                                            errors.category_id ? `${formId}-category-error` : undefined
                                        }
                                    >

                                        <SelectValue placeholder="Select category" />

                                    </SelectTrigger>
                                    <SelectContent>

                                        {categoryOptions.map((category) => (

                                            <SelectItem key={category.value} value={category.value}>
                                                {category.label}
                                            </SelectItem>
                                        ))}

                                    </SelectContent>
                                </Select>

                                {categoryOptions.length === 0 && (
                                    <p className="text-xs text-muted-foreground">
                                        No active asset categories available.
                                    </p>

                                )}

                                <FieldError
                                    id={`${formId}-category-error`}
                                    message={errors.category_id}
                                />

                            </div>

                            <div className="space-y-2">

                                <Label htmlFor={`${formId}-brand`}>
                                    Brand
                                </Label>

                                <Input
                                    id={`${formId}-brand`}
                                    value={formData.brand}
                                    onChange={(event) =>
                                        handleFieldChange(
                                            "brand",
                                            event.target.value
                                        )
                                    }
                                    placeholder="Dell"
                                    maxLength={100}
                                    disabled={submitting}
                                    aria-invalid={Boolean(errors.brand)}
                                    aria-describedby={
                                        errors.brand ? `${formId}-brand-error` : undefined
                                    }
                                />

                                <FieldError
                                    id={`${formId}-brand-error`}
                                    message={errors.brand}
                                />

                            </div>


                            <div className="space-y-2">
                                <Label htmlFor={`${formId}-model`}>
                                    Model
                                </Label>

                                <Input
                                    id={`${formId}-model`}
                                    value={formData.model}
                                    onChange={(event) =>
                                        handleFieldChange(
                                            "model",
                                            event.target.value
                                        )
                                    }
                                    placeholder="Latitude 5440"
                                    maxLength={150}
                                    disabled={submitting}
                                    aria-invalid={Boolean(errors.model)}
                                    aria-describedby={
                                        errors.model ? `${formId}-model-error` : undefined
                                    }
                                />

                                <FieldError
                                    id={`${formId}-model-error`}
                                    message={errors.model}
                                />
                            </div>
                        </div>
                    </section>

                    <section className="space-y-4 border-t pt-4">

                        <h3 className="text-sm font-semibold">
                            Purchase and Warranty
                        </h3>

                        <div className="grid gap-4 sm:grid-cols-2">

                            <div className="space-y-2">

                                <Label htmlFor={`${formId}-purchase-date`}>
                                    Purchase Date *
                                </Label>

                                <Input
                                    id={`${formId}-purchase-date`}
                                    type="date"
                                    value={formData.purchase_date}
                                    max={getTodayDate()}
                                    onChange={(event) =>
                                        handleFieldChange(
                                            "purchase_date",
                                            event.target.value
                                        )
                                    }
                                    disabled={submitting}
                                    aria-invalid={Boolean(errors.purchase_date)}
                                    aria-describedby={
                                        errors.purchase_date
                                            ? `${formId}-purchase-date-error`
                                            : undefined
                                    }
                                    required
                                />

                                <FieldError
                                    id={`${formId}-purchase-date-error`}
                                    message={errors.purchase_date}
                                />

                            </div>


                            <div className="space-y-2">

                                <Label htmlFor={`${formId}-warranty-date`}>
                                    Warranty Expiry Date
                                </Label>

                                <Input
                                    id={`${formId}-warranty-date`}
                                    type="date"
                                    value={formData.warranty_expiry_date}
                                    min={ formData.purchase_date || undefined}
                                    onChange={(event) =>
                                        handleFieldChange(
                                            "warranty_expiry_date",
                                            event.target.value
                                        )
                                    }
                                    disabled={submitting}
                                    aria-invalid={Boolean(
                                        errors.warranty_expiry_date
                                    )}
                                    aria-describedby={
                                        errors.warranty_expiry_date
                                            ? `${formId}-warranty-date-error`
                                            : undefined
                                    }
                                />

                                <FieldError
                                    id={`${formId}-warranty-date-error`}
                                    message={errors.warranty_expiry_date}
                                />
                            </div>
                        </div>
                    </section>

                    <section className="space-y-4 border-t pt-4">

                        <h3 className="text-sm font-semibold">
                            Additional Information
                        </h3>


                        <div className="space-y-2">

                            <Label htmlFor={`${formId}-condition`}>
                                Condition *
                            </Label>

                            <Select
                                items={CONDITION_OPTIONS}
                                value={formData.condition}
                                onValueChange={(value) =>
                                    handleFieldChange( "condition", value ?? ""
                                    )
                                }
                                disabled={submitting}
                            >

                                <SelectTrigger
                                    id={`${formId}-condition`}
                                    className="w-full"
                                    aria-invalid={Boolean(errors.condition)}
                                    aria-describedby={
                                        errors.condition ? `${formId}-condition-error` : undefined
                                    }
                                >

                                    <SelectValue placeholder="Select condition" />

                                </SelectTrigger>
                                <SelectContent>

                                    {CONDITION_OPTIONS.map((condition) => (

                                        <SelectItem
                                            key={condition.value}
                                            value={condition.value}
                                        >
                                            {condition.label}
                                        </SelectItem>

                                    ))}

                                </SelectContent>

                            </Select>
                            <FieldError
                                id={`${formId}-condition-error`}
                                message={errors.condition}
                            />

                        </div>


                        <div className="space-y-2">

                            <Label htmlFor={`${formId}-description`}>
                                Description
                            </Label>

                            <textarea
                                id={`${formId}-description`}
                                value={formData.description}
                                onChange={(event) =>
                                    handleFieldChange(
                                        "description",
                                        event.target.value
                                    )
                                }
                                placeholder="Enter additional information about the asset..."
                                rows={3}
                                disabled={submitting}
                                aria-invalid={Boolean(errors.description)}
                                aria-describedby={
                                    errors.description ? `${formId}-description-error` : undefined
                                }
                                className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50"
                            />

                            <FieldError
                                id={`${formId}-description-error`}
                                message={errors.description}
                            />

                        </div>

                    </section>

                    {submitError && (
                        <div
                            role="alert"
                            className="rounded-md border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
                        >
                            {submitError}
                        </div>

                    )}


                    <DialogFooter>

                        <Button
                            type="button"
                            variant="outline"
                            disabled={submitting}
                            onClick={() => handleOpenChange(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={ submitting || categoryOptions.length === 0}
                        >

                            {
                                submitting
                                    ? isEditing
                                        ? "Saving..."
                                        : "Registering..."
                                    : isEditing
                                        ? "Save Changes"
                                        : "Register Asset"
                            }

                        </Button>
                    </DialogFooter>
                </form> 
            </DialogContent>
        </Dialog>
    );
};


export default AssetForm;