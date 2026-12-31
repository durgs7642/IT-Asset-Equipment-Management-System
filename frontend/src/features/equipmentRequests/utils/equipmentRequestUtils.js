export const REQUEST_TYPE_LABELS = {
    NEW_EQUIPMENT: "New Equipment",
    REPLACEMENT: "Replacement",
    ACCESSORY: "Accessory",
};

export const REQUEST_STATUS_CONFIG = {
    PENDING: {
        label: "Pending",
        className: "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",
    },

    APPROVED: {
        label: "Approved",
        className: "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    },

    REJECTED: {
        label: "Rejected",
        className: "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400",
    },

    CANCELLED: {
        label: "Cancelled",
        className: "border-slate-500/20 bg-slate-500/10 text-slate-600 dark:text-slate-400",
    },

    FULFILLED: {
        label: "Fulfilled",
        className: "border-blue-500/20 bg-blue-500/10 text-blue-600 dark:text-blue-400",
    },
};


export const getRequestTypeLabel = (requestType) => {
    return (
        REQUEST_TYPE_LABELS[requestType] || requestType || "Unknown"
    );
};


export const formatDate = (value) => {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return "—";
    }
    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};


export const formatDateTime = (value) => {

    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
        return "—";
    }

    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    });
};