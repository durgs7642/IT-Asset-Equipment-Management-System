import { Package } from "lucide-react";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    ASSET_STATUS_LABELS,
    ASSET_STATUS_STYLES,
    ASSET_CONDITION_LABELS,
    ASSET_CONDITION_STYLES,
    formatAssetDate,
    formatAssetDateTime,
    getWarrantyInfo,
} from "../utils/assetUtils";


const DetailField = ({
    label,
    value,
    children,
    className = "",
}) => {

    return (

        <div className={`min-w-0 space-y-1 ${className}`}>
            <p className="text-xs text-muted-foreground">
                {label}
            </p>

            {children ?? (
                <p className="break-words text-sm font-medium">
                    {value ?? "—"}
                </p>
            )}
        </div>
    );
};


const DetailSection = ({ title, children }) => {

    return (
        <section className="space-y-4 border-t pt-4">
            <h3 className="text-sm font-semibold">
                {title}
            </h3>
            {children}
        </section>

    );
};

const AssetDetailsDialog = ({
    open,
    onOpenChange,
    asset = null,
}) => {

    if (!asset) {
        return null;
    }

    const warranty = getWarrantyInfo(asset.warranty_expiry_date);

    return (

        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>
                        Asset Details
                    </DialogTitle>
                    <DialogDescription>
                        View complete information about the selected asset.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-6">

                    <div className="flex items-start gap-4 rounded-lg border bg-muted/30 p-4">
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted">
                         <Package className="size-6 text-muted-foreground" />

                        </div>

                        <div className="min-w-0 flex-1 space-y-2">
                            <div>
                                <h3 className="break-words text-lg font-semibold">
                                    {asset.name}
                                </h3>
                                <p className="break-words text-sm text-muted-foreground">
                                    {asset.asset_code}
                                </p>

                            </div>
                            <div className="flex flex-wrap items-center gap-2">


                                <Badge
                                    variant="outline"
                                    className={
                                        ASSET_STATUS_STYLES[
                                        asset.status
                                        ] || ""
                                    }
                                >

                                    {
                                        ASSET_STATUS_LABELS[
                                        asset.status
                                        ] || asset.status
                                    }

                                </Badge>


                                <Badge
                                    variant="outline"
                                    className={
                                        ASSET_CONDITION_STYLES[
                                        asset.condition
                                        ] || ""
                                    }
                                >

                                    {
                                        ASSET_CONDITION_LABELS[
                                        asset.condition
                                        ] || asset.condition
                                    }

                                </Badge>

                            </div>

                        </div>

                    </div>


                    <DetailSection title="Asset Identification">

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                            <DetailField
                                label="Serial Number"
                                value={asset.serial_number}
                            />


                            <DetailField label="Category">

                                <div className="space-y-1">

                                    <p className="break-words text-sm font-medium">
                                        {asset.category_name || "—"}
                                    </p>

                                    {asset.category_is_active === false && (

                                        <Badge variant="secondary">
                                            Inactive Category
                                        </Badge>

                                    )}

                                </div>

                            </DetailField>


                            <DetailField
                                label="Brand"
                                value={asset.brand || "—"}
                            />


                            <DetailField
                                label="Model"
                                value={asset.model || "—"}
                            />

                        </div>

                    </DetailSection>

                    <DetailSection title="Purchase and Warranty">

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                            <DetailField
                                label="Purchase Date"
                                value={
                                    formatAssetDate(
                                        asset.purchase_date
                                    )
                                }
                            />


                            <DetailField label="Warranty Expiry Date">

                                <div className="space-y-1">

                                    <p className="text-sm font-medium">

                                        {
                                            formatAssetDate(
                                                asset.warranty_expiry_date
                                            )
                                        }

                                    </p>

                                    <p
                                        className={
                                            `text-xs font-medium ${warranty.className}`
                                        }
                                    >
                                        {warranty.label}
                                    </p>

                                </div>

                            </DetailField>

                        </div>

                    </DetailSection>

                    <DetailSection title="Additional Information">

                        <DetailField label="Description">

                            <p className="whitespace-pre-wrap break-words text-sm">

                                {
                                    asset.description ||
                                    "No description provided."
                                }

                            </p>

                        </DetailField>

                    </DetailSection>

                    <DetailSection title="Record Information">

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                            <DetailField
                                label="Asset ID"
                                className="sm:col-span-2"
                            >

                                <p className="break-all font-mono text-xs">
                                    {asset.id}
                                </p>

                            </DetailField>


                            <DetailField
                                label="Created By"
                                value={
                                    asset.created_by_name ||
                                    "—"
                                }
                                className="sm:col-span-2"
                            />


                            <DetailField
                                label="Created At"
                                value={
                                    formatAssetDateTime(
                                        asset.created_at
                                    )
                                }
                            />


                            <DetailField
                                label="Last Updated"
                                value={
                                    formatAssetDateTime(
                                        asset.updated_at
                                    )
                                }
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


export default AssetDetailsDialog;