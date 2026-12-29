import {
    Tags,
    Ellipsis,
    Eye,
    Pencil,
    Ban,
    CircleCheck,
} from "lucide-react";

import {
    Table,
    TableHeader,
    TableBody,
    TableHead,
    TableRow,
    TableCell
} from "@/components/ui/table.jsx";

import { Badge } from "@/components/ui/badge.jsx";
import { Button } from "@/components/ui/button.jsx";

import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu.jsx";


const formatDate = (value) => {
    if (!value) return "—";

    return new Intl.DateTimeFormat("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    }).format(new Date(value));
};


const CategoryTable = ({
    categories = [],
    submitting = false,
    onView,
    onEdit,
    onStatusChange,
}) => {
    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Category</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created At</TableHead>
                    <TableHead className="w-20 text-right">
                        Actions
                    </TableHead>
                </TableRow>
            </TableHeader>
            
            <TableBody>
                {categories.length === 0 ? (
                    <TableRow>
                        <TableCell
                            colSpan={5} className="h-48 text-center"
                        >
                            <div className="flex flex-col items-center gap-2">
                                <div className="rounded-full bg-muted p-3">
                                    <Tags className="size-6 text-muted-foreground" />
                                </div>

                                <p className="font-medium">
                                    No categories found
                                </p>

                                <p className="text-sm text-muted-foreground">
                                    No categories match the current criteria.
                                </p>
                            </div>
                        </TableCell>
                    </TableRow>
                ) : (
                    categories.map((category) => (
                        <TableRow key={category.id}>
                            <TableCell>
                                <div className="flex items-center gap-3">
                                    <div className="rounded-md bg-muted p-2">
                                        <Tags className="size-4 text-muted-foreground" />
                                    </div>
                                    <span className="font-medium">
                                        {category.name}
                                    </span>
                                </div>
                            </TableCell>

                            <TableCell>
                                <p
                                    className="max-w-72 truncate text-sm text-muted-foreground"
                                    title={category.description || undefined}
                                >
                                    {category.description || "No description"}
                                </p>
                            </TableCell>

                            <TableCell>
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
                            </TableCell>

                            <TableCell>
                                <span className="text-sm text-muted-foreground"> {formatDate(category.created_at)}
                                </span>
                            </TableCell>

                            <TableCell className="text-right">
                                <DropdownMenu>
                                    <DropdownMenuTrigger
                                        disabled={submitting}
                                        render={
                                            <Button
                                                variant="ghost"
                                                size="icon-sm"
                                                type="button"
                                                aria-label={`Actions for ${category.name}`}
                                            />
                                        }
                                    >
                                        <Ellipsis className="size-4" />
                                    </DropdownMenuTrigger>

                                    <DropdownMenuContent
                                        align="end" className="w-48"
                                    >
                                        <DropdownMenuItem
                                            onClick={() => onView(category)}
                                        >
                                            <Eye className="size-4" />
                                            View Details
                                        </DropdownMenuItem>

                                        <DropdownMenuItem
                                            onClick={() => onEdit(category)}
                                        >
                                            <Pencil className="size-4" />
                                            Edit Category
                                        </DropdownMenuItem>

                                        <DropdownMenuSeparator />

                                        <DropdownMenuItem
                                            variant={
                                                category.is_active
                                                    ? "destructive"
                                                    : "default"
                                            }
                                            onClick={() => onStatusChange(category)}
                                        >
                                            {category.is_active ? (
                                                <>
                                                    <Ban className="size-4" />
                                                    Deactivate
                                                </>
                                            ) : (
                                                <>
                                                    <CircleCheck className="size-4" />
                                                    Activate
                                                </>
                                            )}
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </TableCell>
                        </TableRow>
                    ))
                )}
            </TableBody>
        </Table>
    )
}


export default CategoryTable;