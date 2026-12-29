import {
    Tags,
    CalendarDays,
    Clock,
    Fingerprint,
} from "lucide-react";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog.jsx";

import { Badge } from "@/components/ui/badge.jsx";
import { Button } from "@/components/ui/button.jsx";


const formatDateTime = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "—";

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    }).format(date);
};


const CategoryDetailsDialog = ({
    open,
    onOpenChange,
    category = null,
}) => {

    if (!category) return null;


    return (
        <Dialog
            open={open}
            onOpenChange={onOpenChange}
        >
            <DialogContent className="sm:max-w-lg">

                <DialogHeader>
                    <DialogTitle>
                        Asset Category Details
                    </DialogTitle>

                    <DialogDescription>
                        View information about the selected asset category.
                    </DialogDescription>
                </DialogHeader>


                <div className="grid gap-5">

                    <div className="flex items-center gap-4 rounded-lg border p-4">

                        <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted">
                            <Tags className="size-6 text-muted-foreground" />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1">

                            <h3 className="break-words text-lg font-semibold">
                                {category.name}
                            </h3>

                            <p className="text-sm text-muted-foreground">
                                Asset Category
                            </p>

                        </div>

                        <Badge
                            variant="outline"
                            className={
                                category.is_active
                                    ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-400"
                                    : "border-border bg-muted text-muted-foreground"
                            }
                        >
                            {category.is_active ? "Active" : "Inactive"}
                        </Badge>

                    </div>

                    <div className="space-y-2">

                        <h4 className="text-sm font-medium">
                            Description
                        </h4>

                        <p className="max-h-40 overflow-y-auto whitespace-pre-wrap break-words rounded-lg border bg-muted/30 p-3 text-sm text-muted-foreground">
                            {category.description || "No description provided."}
                        </p>

                    </div>

                    <div className="space-y-2">

                        <div className="flex items-center gap-2">
                            <Fingerprint className="size-4 text-muted-foreground" />

                            <h4 className="text-sm font-medium">
                                Category ID
                            </h4>
                        </div>

                        <p className="select-all break-all rounded-lg bg-muted px-3 py-2 font-mono text-xs text-muted-foreground">
                            {category.id}
                        </p>

                    </div>

                    <div className="grid gap-4 border-t pt-4 sm:grid-cols-2">

                        <div className="space-y-2">

                            <div className="flex items-center gap-2">
                                <CalendarDays className="size-4 text-muted-foreground" />

                                <h4 className="text-sm font-medium">
                                    Created At
                                </h4>
                            </div>

                            <p className="text-sm text-muted-foreground">
                                {formatDateTime(category.created_at)}
                            </p>

                        </div>


                        <div className="space-y-2">

                            <div className="flex items-center gap-2">
                                <Clock className="size-4 text-muted-foreground" />

                                <h4 className="text-sm font-medium">
                                    Last Updated
                                </h4>
                            </div>

                            <p className="text-sm text-muted-foreground">
                                {formatDateTime(category.updated_at)}
                            </p>

                        </div>

                    </div>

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

export default CategoryDetailsDialog;