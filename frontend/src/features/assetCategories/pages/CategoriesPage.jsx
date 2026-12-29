import { useState } from "react";

import {
    Tags,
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

import { useAssetCategories } from "../hooks/useAssetCategories.js";
import CategoryTable from "../components/CategoryTable.jsx";
import CategoryForm from "../components/CategoryForm.jsx";
import CategoryDetailsDialog from "../components/CategoryDetailsDialog.jsx";


const STATUS_OPTIONS = [
    { value: "all", label: "All statuses" },
    { value: "active", label: "Active" },
    { value: "inactive", label: "Inactive" },
];


const CategoriesPage = () => {

    const {
        categories,
        loading,
        submitting,
        error,
        fetchCategories,
        addCategory,
        editCategory,
        changeCategoryStatus,
    } = useAssetCategories();


    const [searchQuery, setSearchQuery] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");


    const [formOpen, setFormOpen] = useState(false);

    const [selectedCategory, setSelectedCategory] =
        useState(null);


    const [detailsCategory, setDetailsCategory] =
        useState(null);

    const [statusCategory, setStatusCategory] =
        useState(null);

    const totalCategories = categories.length;
    const activeCategories = categories.filter(
        (category) => category.is_active
    ).length;

    const inactiveCategories = totalCategories - activeCategories;


    const statistics = [
        {
            label: "Total Categories",
            value: totalCategories,
            description: "All registered asset categories",
            icon: Tags,
        },
        {
            label: "Active Categories",
            value: activeCategories,
            description: "Available for asset registration",
            icon: CircleCheck,
        },
        {
            label: "Inactive Categories",
            value: inactiveCategories,
            description: "Currently disabled categories",
            icon: CircleX,
        },
    ];

    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filteredCategories = categories.filter(
        (category) => {
            const matchesSearch =
                category.name
                    .toLowerCase()
                    .includes(normalizedQuery) ||
                (category.description ?? "")
                    .toLowerCase()
                    .includes(normalizedQuery);

            const matchesStatus =
                statusFilter === "all" ||
                (statusFilter === "active" && category.is_active) ||
                (statusFilter === "inactive" && !category.is_active);

            return matchesSearch && matchesStatus;
        }
    );


    const handleCreate = () => {
        setSelectedCategory(null);
        setFormOpen(true);
    };

    const handleEdit = (category) => {
        setSelectedCategory(category);
        setFormOpen(true);
    };

    const handleFormOpenChange = (nextOpen) => {
        setFormOpen(nextOpen);

        if (!nextOpen) {
            setSelectedCategory(null);
        }
    };


    const handleView = (category) => {
        setDetailsCategory(category);
    };


    const handleDetailsOpenChange = (nextOpen) => {
        if (!nextOpen) {
            setDetailsCategory(null);
        }
    };


    const notifyMutationSuccess = (result) => {
        toast.success(
            result.message || "Changes saved successfully."
        );

        if (!result.refreshed) {
            toast.warning(
                "Changes saved, but the category list could not be refreshed."
            );
        }
    };


    const handleFormSubmit = async (payload) => {

        const result = selectedCategory
            ? await editCategory(
                selectedCategory.id,
                payload
            )
            : await addCategory(payload);

        if (result.success) {
            notifyMutationSuccess(result);
            handleFormOpenChange(false);
        }

        return result;
    };


    const handleStatusChange = (category) => {
        setStatusCategory(category);
    };


    const handleStatusDialogChange = (nextOpen) => {
        if (!nextOpen && !submitting) {
            setStatusCategory(null);
        }
    };

    const handleConfirmStatusChange = async () => {

        if (!statusCategory || submitting) return;

        const result = await changeCategoryStatus(
            statusCategory.id,
            !statusCategory.is_active
        );

        if (result.success) {
            notifyMutationSuccess(result);
            setStatusCategory(null);
        } else {
            toast.error(
                result.message ||
                "Failed to update category status."
            );
        }
    };

    const handleRefresh = async () => {
        const refreshed = await fetchCategories();

        if (!refreshed) {
            toast.error("Failed to refresh asset categories.");
        }
    };


    return (
        <div className="space-y-6">

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        Asset Categories
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Manage and organize IT asset categories
                        and their status.
                    </p>
                </div>

                <Button
                    type="button"
                    size="lg"
                    onClick={handleCreate}
                    disabled={submitting || loading}
                    className="w-fit"
                >
                    <Plus aria-hidden="true" />
                    Add Category
                </Button>

            </div>


            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

                {loading && categories.length === 0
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
                                error && categories.length === 0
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
                                Category Directory
                            </CardTitle>

                            <CardDescription>
                                View and manage all asset categories.
                            </CardDescription>

                        </div>

                        <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={handleRefresh}
                            disabled={loading || submitting}
                            aria-label="Refresh asset categories"
                            title="Refresh asset categories"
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

                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <div className="relative w-full sm:max-w-sm">

                            <Search
                                aria-hidden="true"
                                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                            />

                            <Input
                                type="search"
                                placeholder="Search categories..."
                                aria-label="Search asset categories"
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
                                aria-label="Filter categories by status"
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


                        {(searchQuery || statusFilter !== "all") && (
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => {
                                    setSearchQuery("");
                                    setStatusFilter("all");
                                }}
                            >
                                Clear filters
                            </Button>
                        )}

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
                                        Unable to load asset categories
                                    </p>

                                    <p className="mt-1 text-sm text-muted-foreground">
                                        {error}
                                    </p>

                                    {categories.length > 0 && (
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

                    {loading && categories.length === 0 ? (

                        <div
                            className="space-y-3"
                            aria-busy="true"
                            aria-label="Loading asset categories"
                        >
                            {Array.from({ length: 5 }, (_, index) => (
                                <Skeleton
                                    key={index}
                                    className="h-14 w-full"
                                />
                            ))}
                        </div>

                    ) : !error || categories.length > 0 ? (

                        <>
                            <CategoryTable
                                categories={filteredCategories}
                                submitting={submitting || loading}
                                onView={handleView}
                                onEdit={handleEdit}
                                onStatusChange={handleStatusChange}
                            />

                            <p
                                className="text-xs text-muted-foreground"
                                aria-live="polite"
                            >
                                Showing {filteredCategories.length} of{" "}
                                {totalCategories} categories
                            </p>
                        </>

                    ) : null}

                </CardContent>

            </Card>

            {formOpen && (
                <CategoryForm
                    key={selectedCategory?.id ?? "create"}
                    open={formOpen}
                    onOpenChange={handleFormOpenChange}
                    category={selectedCategory}
                    submitting={submitting}
                    onSubmit={handleFormSubmit}
                />
            )}

            {detailsCategory && (
                <CategoryDetailsDialog
                    open={Boolean(detailsCategory)}
                    onOpenChange={handleDetailsOpenChange}
                    category={detailsCategory}
                />
            )}

            {statusCategory && (
                <Dialog
                    open={Boolean(statusCategory)}
                    onOpenChange={handleStatusDialogChange}
                >
                    <DialogContent
                        className="sm:max-w-md"
                        showCloseButton={!submitting}
                    >

                        <DialogHeader>

                            <DialogTitle>
                                {statusCategory.is_active
                                    ? "Deactivate Category"
                                    : "Activate Category"}
                            </DialogTitle>

                            <DialogDescription>
                                Are you sure you want to{" "}
                                {statusCategory.is_active ? "deactivate" : "activate"}{" "}
                                <strong>{statusCategory.name}</strong>?
                            </DialogDescription>

                        </DialogHeader>


                        <p className="text-sm text-muted-foreground">
                            {statusCategory.is_active
                                ? "This category will be marked as inactive without deleting its record."
                                : "This category will be marked as active again."}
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
                                    statusCategory.is_active ? "destructive" : "default"
                                }
                                disabled={submitting}
                                onClick={handleConfirmStatusChange}
                            >
                                {submitting
                                    ? "Updating..."
                                    : statusCategory.is_active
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

export default CategoriesPage;