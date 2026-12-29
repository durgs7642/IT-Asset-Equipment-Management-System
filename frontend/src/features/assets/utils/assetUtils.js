export const ASSET_STATUS_LABELS = {
    AVAILABLE: "Available",
    ALLOCATED: "Allocated",
    UNDER_MAINTENANCE: "Under Maintenance",
    RETIRED: "Retired",
};


export const ASSET_CONDITION_LABELS = {
    NEW: "New",
    GOOD: "Good",
    FAIR: "Fair",
    POOR: "Poor",
    DAMAGED: "Damaged",
};


export const ASSET_STATUS_STYLES = {
    AVAILABLE: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    ALLOCATED: "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
    UNDER_MAINTENANCE: "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    RETIRED: "border-border bg-muted text-muted-foreground",
};


export const ASSET_CONDITION_STYLES = {
    NEW: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    GOOD: "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
    FAIR: "border-yellow-500/20 bg-yellow-500/10 text-yellow-600 dark:text-yellow-400",
    POOR: "border-orange-500/20 bg-orange-500/10 text-orange-600 dark:text-orange-400",
    DAMAGED: "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400",
};


export const getDateOnly = (value) => {
    if (typeof value !== "string") {
        return "";
    }

    const date = value.slice(0, 10);
    return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : "";
};


export const formatAssetDate = (value) => {
    const dateOnly = getDateOnly(value);
    if (!dateOnly) {
        return "—";
    }

    const date = new Date(`${dateOnly}T00:00:00Z`);

    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
    }).format(date);
};


export const getTodayDate = () => {
    const today = new Date();
    const year = today.getFullYear();

    const month = String( today.getMonth() + 1).padStart(2, "0");
    const day = String( today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};


export const getWarrantyInfo = (expiryDate) => {

    const dateOnly = getDateOnly(expiryDate);

    if (!dateOnly) {

        return {
            label: "Not specified",
            status: "NOT_SPECIFIED",
            className: "text-muted-foreground",
        };
    }

    const today = new Date( `${getTodayDate()}T00:00:00Z`);

    const expiry = new Date( `${dateOnly}T00:00:00Z`);

    const daysRemaining = Math.round(
        (expiry.getTime() - today.getTime()) /
        (1000 * 60 * 60 * 24)
    );

    if (Number.isNaN(daysRemaining)) {

        return {
            label: "Invalid date",
            status: "INVALID",
            className: "text-muted-foreground",
        };
    }

    if (daysRemaining < 0) {

        return {
            label: "Expired",
            status: "EXPIRED",
            className: "text-red-600 dark:text-red-400",
        };
    }

    if (daysRemaining <= 30) {

        return {
            label: "Expiring soon",
            status: "EXPIRING_SOON",
            className: "text-amber-600 dark:text-amber-400",
        };
    }

    return {
        label: "Active",
        status: "ACTIVE",
        className: "text-emerald-600 dark:text-emerald-400",
    };
};

export const formatAssetDateTime = (value) => {
    if (!value) {
        return "—";
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return "—";
    }
    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    }).format(date);
};