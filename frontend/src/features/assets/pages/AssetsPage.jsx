import { useState } from "react";

import {
    Package,
    PackageCheck,
    Users,
    Wrench,
    Archive,
    Plus,
    Search,
    RefreshCw,
    AlertCircle,
    ShieldAlert,
    X,
} from "lucide-react";

import { toast } from "sonner";
import StatCard from "@/components/common/StatCard.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Skeleton } from "@/components/ui/skeleton.jsx";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    CardDescription,
} from "@/components/ui/card.jsx";

import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select.jsx";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog.jsx";

import { useAssets } from "../hooks/useAssets.js";

import AssetTable from "../components/AssetTable.jsx";

import AssetForm from "../components/AssetForm.jsx";

import AssetDetailsDialog from "../components/AssetDetailsDialog.jsx";

import {
    ASSET_STATUS_LABELS,
    ASSET_CONDITION_LABELS,
    getWarrantyInfo,
} from "../utils/assetUtils.js";

const STATUS_OPTIONS = [
    {
        value: "all",
        label: "All Statuses",
    },

    ...Object.entries(ASSET_STATUS_LABELS).map(
        ([value, label]) => ({
            value,
            label,
        })
    ),
];


const CONDITION_OPTIONS = [
    {
        value: "all",
        label: "All Conditions",
    },

    ...Object.entries(ASSET_CONDITION_LABELS).map(
        ([value, label]) => ({
            value,
            label,
        })
    ),
];


const WARRANTY_OPTIONS = [
    {
        value: "all",
        label: "All Warranties",
    },
    {
        value: "ACTIVE",
        label: "Active",
    },
    {
        value: "EXPIRING_SOON",
        label: "Expiring Soon",
    },
    {
        value: "EXPIRED",
        label: "Expired",
    },
    {
        value: "NOT_SPECIFIED",
        label: "Not Specified",
    },
];

const FilterSelect = ({
    options,
    value,
    onValueChange,
    label,
    disabled = false,
}) => {

    return (

        <Select
            items={options}
            value={value}
            onValueChange={(nextValue) =>
                onValueChange(nextValue ?? "all")
            }
            disabled={disabled}
        >

            <SelectTrigger
                className="w-full"
                aria-label={label}
            >

                <SelectValue placeholder={label} />

            </SelectTrigger>

            <SelectContent>

                {options.map((option) => (
                    <SelectItem
                        key={option.value}
                        value={option.value}
                    >
                        {option.label}
                    </SelectItem>

                ))}
            </SelectContent>
        </Select>

    );
};

const AssetTableSkeleton = () => {

    return (

        <div
            className="space-y-4"
            role="status"
            aria-label="Loading asset inventory"
        >

            <Skeleton className="h-10 w-full" />

            {Array.from({ length: 5 }).map((_, index) => (
                <Skeleton
                    key={index}
                    className="h-14 w-full"
                />

            ))}

        </div>

    );
};

const AssetsPage = () => {

    const {
        assets,
        categories,
        loading,
        submitting,
        error,

        canViewAssets,
        canManageAssets,

        fetchAssets,
        addAsset,
        editAsset,
        changeAssetStatus,
    } = useAssets();

    

    const [searchQuery, setSearchQuery] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");
    const [conditionFilter, setConditionFilter] = useState("all");
    const [warrantyFilter, setWarrantyFilter] = useState("all");

    const [formOpen, setFormOpen] = useState(false);
    const [selectedAsset, setSelectedAsset] = useState(null);
    const [detailsAsset, setDetailsAsset] = useState(null);
    const [retireAsset, setRetireAsset] = useState(null);

    const totalAssets = assets.length;

    const availableAssets = assets.filter(
        (asset) => asset.status === "AVAILABLE"
    ).length;

    const allocatedAssets = assets.filter(
        (asset) => asset.status === "ALLOCATED"
    ).length;

    const maintenanceAssets = assets.filter(
        (asset) => asset.status === "UNDER_MAINTENANCE"
    ).length;

    const retiredAssets = assets.filter(
        (asset) => asset.status === "RETIRED"
    ).length;


    const inventoryCategories = Array.from( new Map(
            assets
                .filter((asset) => asset.category_id)
                .map((asset) => [

                    asset.category_id,

                    {
                        value: asset.category_id,

                        label:
                            asset.category_name ||
                            "Unknown Category",
                    },
                ])

        ).values()

    ).sort((first, second) =>
        first.label.localeCompare(second.label)
    );


    const categoryOptions = [
        {
            value: "all",
            label: "All Categories",
        },

        ...inventoryCategories,
    ];


    const normalizedSearch = searchQuery.trim().toLowerCase();


    const filteredAssets = assets.filter((asset) => {

        const matchesSearch = !normalizedSearch || [
                asset.name,
                asset.asset_code,
                asset.serial_number,
                asset.brand,
                asset.model,
                asset.category_name,
            ].some((value) =>

                String(value ?? "")
                    .toLowerCase()
                    .includes(normalizedSearch)

            );


        const matchesCategory = categoryFilter === "all" || asset.category_id === categoryFilter;

        const matchesStatus = statusFilter === "all" || asset.status === statusFilter;

        const matchesCondition = conditionFilter === "all" || asset.condition === conditionFilter;


        const warranty = getWarrantyInfo(
            asset.warranty_expiry_date
        );


        const matchesWarranty = warrantyFilter === "all" || warranty.status === warrantyFilter;


        return (
            matchesSearch &&
            matchesCategory &&
            matchesStatus &&
            matchesCondition &&
            matchesWarranty
        );
    });

    const hasActiveFilters =
        Boolean(normalizedSearch) ||
        categoryFilter !== "all" ||
        statusFilter !== "all" ||
        conditionFilter !== "all" ||
        warrantyFilter !== "all";


    const handleClearFilters = () => {

        setSearchQuery("");
        setCategoryFilter("all");
        setStatusFilter("all");
        setConditionFilter("all");
        setWarrantyFilter("all");
    };

    const handleRefresh = async () => {

        const refreshed = await fetchAssets();

        if (refreshed) {

            toast.success( "Asset inventory refreshed successfully.");

        } else {
            toast.error(
                "Unable to refresh asset inventory."
            );
        }
    };


    const handleAddAsset = () => {

        if (!canManageAssets) return;
        setSelectedAsset(null);
        setFormOpen(true);
    };


    const handleEditAsset = (asset) => {

        if ( !canManageAssets || asset.status === "RETIRED") {
            return;
        }

        setSelectedAsset(asset);

        setFormOpen(true);
    };

    const handleFormOpenChange = (open) => {

        if (submitting) return;

        setFormOpen(open);

        if (!open) {
            setSelectedAsset(null);
        }
    };


    const handleSaveAsset = async (assetData) => {

        const result = selectedAsset ? await editAsset( selectedAsset.id, assetData) : await addAsset(assetData);

        if (result.success) {

            toast.success(result.message);
            setFormOpen(false);

            setSelectedAsset(null);

            if (!result.refreshed) {

                toast.warning(
                    "Asset saved, but inventory could not be refreshed. Please refresh manually."
                );
            }
        }

        return result;
    };


    const handleViewAsset = (asset) => {
        setDetailsAsset(asset);
    };


    const handleRetireAsset = (asset) => {

        if (
            !canManageAssets ||
            asset.status !== "AVAILABLE"
        ) {
            return;
        }

        setRetireAsset(asset);
    };


    const handleConfirmRetirement = async () => {

        if (!retireAsset || !canManageAssets || submitting) {
            return;
        }


        const result = await changeAssetStatus( retireAsset.id, "RETIRED");


        if (result.success) {

            toast.success(result.message);
            setRetireAsset(null);


            if (!result.refreshed) {
                toast.warning(
                    "Asset retired, but inventory could not be refreshed. Please refresh manually."
                );
            }

        } else {
            toast.error(result.message);
        }
    };


    if (!canViewAssets) {

        return (

            <Card>

                <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
                    <ShieldAlert className="size-10 text-muted-foreground" />
                    <h2 className="text-lg font-semibold">
                        Inventory Access Restricted
                    </h2>

                    <p className="max-w-md text-sm text-muted-foreground">
                        You do not have permission to access
                        the complete asset inventory.
                    </p>

                </CardContent>
            </Card>
        );
    }


    return (

        <div className="space-y-6">

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="space-y-1">
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Asset Inventory
                    </h1>

                    <p className="text-sm text-muted-foreground">

                        {
                            canManageAssets ? "Manage and monitor company-owned IT equipment." : "View and monitor company-owned IT equipment."
                        }

                    </p>

                </div>


                {canManageAssets && (

                    <Button
                        onClick={handleAddAsset}
                        disabled={
                            loading ||
                            submitting ||
                            Boolean(error) ||
                            categories.length === 0
                        }
                    >

                        <Plus className="size-4" />

                        Register Asset

                    </Button>

                )}

            </div>


            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">

                {loading && assets.length === 0 ? (

                    Array.from({ length: 5 }).map((_, index) => (

                        <Skeleton
                            key={index}
                            className="h-32 w-full rounded-xl"
                        />

                    ))

                ) : (

                    <>

                        <StatCard
                            label="Total Assets"
                            value={totalAssets}
                            description="Registered IT equipment"
                            icon={Package}
                        />

                        <StatCard
                            label="Available"
                            value={availableAssets}
                            description="Unallocated inventory"
                            icon={PackageCheck}
                        />

                        <StatCard
                            label="Allocated"
                            value={allocatedAssets}
                            description="Assigned to employees"
                            icon={Users}
                        />

                        <StatCard
                            label="Under Maintenance"
                            value={maintenanceAssets}
                            description="Assets undergoing repair"
                            icon={Wrench}
                        />

                        <StatCard
                            label="Retired"
                            value={retiredAssets}
                            description="Removed from active service"
                            icon={Archive}
                        />

                    </>

                )}

            </div>

            {
                canManageAssets &&
                !loading &&
                !error &&
                categories.length === 0 && (

                    <div
                        role="status"
                        className="flex items-start gap-3 rounded-lg border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-700 dark:text-amber-400"
                    >

                        <AlertCircle className="mt-0.5 size-4 shrink-0" />

                        <div className="space-y-1">

                            <p className="font-medium">
                                No active asset categories available.
                            </p>

                            <p>
                                An administrator must activate or
                                create an asset category before
                                new assets can be registered.
                            </p>

                        </div>

                    </div>

                )
            }


            <Card>

                <CardHeader>

                    <div className="flex flex-wrap items-center justify-between gap-3">

                        <div className="space-y-1">

                            <CardTitle>
                                Asset Records
                            </CardTitle>

                            <CardDescription>
                                Search, filter and view registered assets.
                            </CardDescription>

                        </div>


                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleRefresh}
                            disabled={loading || submitting}
                        >

                            <RefreshCw
                                className={
                                    `size-4 ${loading ? "animate-spin" : ""}`
                                }
                            />

                            Refresh

                        </Button>

                    </div>

                </CardHeader>


                <CardContent className="space-y-4">


                    <div className="relative">

                        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                        <Input
                            value={searchQuery}
                            onChange={(event) =>
                                setSearchQuery(event.target.value)
                            }
                            placeholder="Search by name, asset code, serial number, brand or model..."
                            aria-label="Search asset inventory"
                            className="pl-9"
                        />

                    </div>


                    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">

                        <FilterSelect
                            options={categoryOptions}
                            value={categoryFilter}
                            onValueChange={setCategoryFilter}
                            label="Filter by category"
                        />

                        <FilterSelect
                            options={STATUS_OPTIONS}
                            value={statusFilter}
                            onValueChange={setStatusFilter}
                            label="Filter by status"
                        />

                        <FilterSelect
                            options={CONDITION_OPTIONS}
                            value={conditionFilter}
                            onValueChange={setConditionFilter}
                            label="Filter by condition"
                        />

                        <FilterSelect
                            options={WARRANTY_OPTIONS}
                            value={warrantyFilter}
                            onValueChange={setWarrantyFilter}
                            label="Filter by warranty"
                        />

                    </div>


                    <div className="flex flex-wrap items-center justify-between gap-2">

                        <p
                            className="text-sm text-muted-foreground"
                            aria-live="polite"
                        >

                            Showing {filteredAssets.length} of{" "}
                            {totalAssets} assets

                        </p>

                        {hasActiveFilters && (

                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={handleClearFilters}
                            >

                                <X className="size-4" />

                                Clear Filters

                            </Button>

                        )}

                    </div>


                    {error && (

                        <div
                            role="alert"
                            className="flex flex-col gap-3 rounded-lg border border-destructive/20 bg-destructive/10 p-4 sm:flex-row sm:items-center sm:justify-between"
                        >

                            <div className="flex items-start gap-2 text-sm text-destructive">

                                <AlertCircle className="mt-0.5 size-4 shrink-0" />
                                <div className="space-y-1">
                                    <p>{error}</p>

                                    {assets.length > 0 && (
                                        <p className="text-xs">
                                            Previously loaded inventory
                                            is being displayed and may
                                            be outdated.
                                        </p>
                                    )}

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

                    {loading && assets.length === 0 ? (
                        <AssetTableSkeleton />

                    ) : error && assets.length === 0 ? (

                        <div className="py-10 text-center text-sm text-muted-foreground">
                            Asset inventory could not be loaded.
                        </div>

                    ) : (

                        <AssetTable
                            assets={filteredAssets}
                            canManageAssets={
                                canManageAssets &&
                                !error
                            }
                            submitting={submitting || loading}
                            onView={handleViewAsset}
                            onEdit={handleEditAsset}
                            onRetire={handleRetireAsset}
                        />
                    )}
                </CardContent>

            </Card>

            {formOpen && canManageAssets && (

                <AssetForm
                    key={selectedAsset?.id ?? "create"}
                    open={formOpen}
                    onOpenChange={handleFormOpenChange}
                    asset={selectedAsset}
                    categories={categories}
                    submitting={submitting}
                    onSubmit={handleSaveAsset}
                />

            )}

            {detailsAsset && (

                <AssetDetailsDialog
                    open={Boolean(detailsAsset)}
                    asset={detailsAsset}
                    onOpenChange={(open) => {

                        if (!open) {
                            setDetailsAsset(null);
                        }
                    }}
                />

            )}


            {retireAsset && canManageAssets && (

                <Dialog
                    open={Boolean(retireAsset)}
                    onOpenChange={(open) => {

                        if (!open && !submitting) {
                            setRetireAsset(null);
                        }
                    }}
                >

                    <DialogContent className="sm:max-w-md">
                        <DialogHeader>
                            <DialogTitle>
                                Retire Asset
                            </DialogTitle>

                            <DialogDescription>
                                Confirm whether this asset should
                                be removed from active service.
                            </DialogDescription>
                        </DialogHeader>


                        <div className="space-y-4">
                            <div className="rounded-lg border bg-muted/30 p-3">
                                <p className="text-sm font-medium">
                                    {retireAsset.name}
                                </p>

                                <p className="text-xs text-muted-foreground">
                                    {retireAsset.asset_code}
                                </p>
                            </div>


                            <div className="flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-700 dark:text-amber-400">

                                <AlertCircle className="mt-0.5 size-4 shrink-0" />

                                <p>
                                    Retired assets cannot be edited
                                    or allocated. The asset record
                                    will remain in the inventory
                                    for historical reference.
                                    This action cannot be reversed
                                    through the current application.
                                </p>
                            </div>
                        </div>


                        <DialogFooter>
                            <Button
                                variant="outline"
                                disabled={submitting}
                                onClick={() => setRetireAsset(null)}
                            >
                                Cancel
                            </Button>

                            <Button
                                variant="destructive"
                                disabled={submitting}
                                onClick={handleConfirmRetirement}
                            >

                                <Archive className="size-4" />
                                {
                                    submitting ? "Retiring..." : "Retire Asset"
                                }

                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
            )}
        </div>

    );
};


export default AssetsPage;