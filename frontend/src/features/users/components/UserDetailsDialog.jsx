import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog.jsx";

import { Button } from "@/components/ui/button.jsx";
import { Badge } from "@/components/ui/badge.jsx";
import { roleNames } from "@/components/layout/navigation.js";


const dateTimeFormatter = new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
});


const formatDateTime = (value, fallback = "Not available") => {
    if (!value) return fallback;
    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return fallback;
    }

    return dateTimeFormatter.format(date);
};


const getInitials = (name) => {
    if (!name?.trim()) return "U";

    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0).toUpperCase())
        .join("");
};


const DetailItem = ({ label, children }) => {
    return (
        <div className="min-w-0 space-y-1">
            <dt className="text-xs font-medium text-muted-foreground">
                {label}
            </dt>
            <dd className="break-words text-sm font-medium text-foreground">
                {children}
            </dd>
        </div>
    );
};


const UserDetailsDialog = ({ open, onOpenChange, user }) => {
    if (!user) return null;

    return (
        <Dialog
            open={open} onOpenChange={onOpenChange}
        >
            <DialogContent
                className="max-h-[90dvh] overflow-y-auto sm:max-w-lg"
            >
                <DialogHeader>
                    <DialogTitle>
                        Employee Details
                    </DialogTitle>

                    <DialogDescription>
                        View employee information and account details.
                    </DialogDescription>
                </DialogHeader>


                <div className="space-y-5">
                    <div className="flex items-center gap-4">

                        <div
                            aria-hidden="true"
                            className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary/10 text-lg font-semibold text-primary"
                        >
                            {getInitials(user.full_name)}
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">
                            <h3 className="break-words text-base font-semibold">
                                {user.full_name}
                            </h3>
                            <p className="break-all text-sm text-muted-foreground">
                                {user.email}
                            </p>

                            <Badge
                                variant="outline"
                                className={
                                    user.is_active
                                        ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-400"
                                        : "border-border bg-muted text-muted-foreground"
                                }
                            >
                                {user.is_active ? "Active" : "Inactive"}
                            </Badge>

                        </div>

                    </div>

                    <section className="space-y-3 border-t pt-4">

                        <h3 className="text-sm font-semibold">
                            Employee Information
                        </h3>

                        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                            <DetailItem label="Employee code">
                                {user.employee_code || "Not assigned"}
                            </DetailItem>

                            <DetailItem label="Department">
                                {user.department_name || "Unassigned"}
                            </DetailItem>

                            <div className="sm:col-span-2">
                                <DetailItem label="Email address">
                                    {user.email}
                                </DetailItem>
                            </div>

                        </dl>

                    </section>


                    <section className="space-y-3 border-t pt-4">
                        <h3 className="text-sm font-semibold">
                            Assigned Roles
                        </h3>

                        {user.roles?.length ? (
                            <div className="flex flex-wrap gap-2">
                                {user.roles.map((role) => (
                                    <Badge
                                        key={role}
                                        variant="secondary"
                                    >
                                        {roleNames[role] || role}
                                    </Badge>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground">
                                No roles assigned.
                            </p>
                        )}

                    </section>

                    <section className="space-y-3 border-t pt-4">

                        <h3 className="text-sm font-semibold">
                            Account Information
                        </h3>

                        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                            <DetailItem label="Account status">
                                {user.is_active  ? "Active" : "Inactive"}
                            </DetailItem>

                            <DetailItem label="Last login">
                                {formatDateTime(
                                    user.last_login_at,
                                    "Never logged in"
                                )}
                            </DetailItem>

                            <DetailItem label="Created at">
                                {formatDateTime(user.created_at)}
                            </DetailItem>

                            <DetailItem label="Last updated">
                                {formatDateTime(user.updated_at)}
                            </DetailItem>

                        </dl>

                    </section>

                    <section className="space-y-1 border-t pt-4">

                        <p className="text-xs font-medium text-muted-foreground">
                            User ID
                        </p>

                        <p className="break-all font-mono text-xs text-muted-foreground">
                            {user.id}
                        </p>

                    </section>

                </div>


                <DialogFooter>
                    <Button
                        type="button" variant="outline"
                        onClick={() => onOpenChange(false)}
                    >
                        Close
                    </Button>
                </DialogFooter>

            </DialogContent>
        </Dialog>
    );
};

export default UserDetailsDialog;