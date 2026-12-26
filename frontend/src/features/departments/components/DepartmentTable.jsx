import {
    Building2,
    Ellipsis,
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
    TableCell,
} from "@/components/ui/table";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

const DepartmentTable = ({
    departments = [],
    submitting = false,
    onEdit,
    onStatusChange,
}) => {
    return (
        <div className="overflow-hidden rounded-lg border bg-card">
            <Table>
                <TableHeader>
                    <TableRow className="bg-muted/40 hover:bg-muted/40">
                        <TableHead className="px-4 py-3">
                            Department
                        </TableHead>

                        <TableHead className="px-4 py-3">
                            Total Users
                        </TableHead>

                        <TableHead className="px-4 py-3">
                            Status
                        </TableHead>

                        <TableHead className="px-4 py-3 text-right">
                            Actions
                        </TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {departments.length === 0 ? (
                        <TableRow>
                            <TableCell
                                colSpan={4}
                                className="h-48 text-center"
                            >
                                <div className="flex flex-col items-center gap-2">
                                    <Building2
                                        className="size-8 text-muted-foreground"
                                        aria-hidden="true"
                                    />

                                    <p className="font-medium">
                                        No departments found
                                    </p>

                                    <p className="text-sm text-muted-foreground">
                                        No departments match the current view.
                                    </p>
                                </div>
                            </TableCell>
                        </TableRow>
                    ) : (
                        departments.map((department) => (
                            <TableRow key={department.id}>
                                <TableCell className="px-4 py-3">
                                    <div className="flex items-center gap-3">
                                        <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted">
                                            <Building2
                                                className="size-4 text-muted-foreground"
                                                aria-hidden="true"
                                            />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="font-medium">
                                                {department.name}
                                            </p>

                                            <p className="max-w-64 truncate text-xs text-muted-foreground">
                                                {department.description ||
                                                    "No description"}
                                            </p>
                                        </div>
                                    </div>
                                </TableCell>

                                <TableCell className="px-4 py-3 tabular-nums">
                                    {department.total_users}
                                </TableCell>

                                <TableCell className="px-4 py-3">
                                    <Badge
                                        variant="outline"
                                        className={
                                            department.is_active
                                                ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-400"
                                                : "border-border bg-muted text-muted-foreground"
                                        }
                                    >
                                        <span
                                            aria-hidden="true"
                                            className={`size-1.5 rounded-full ${department.is_active
                                                    ? "bg-emerald-500"
                                                    : "bg-muted-foreground"
                                                }`}
                                        />

                                        {department.is_active
                                            ? "Active"
                                            : "Inactive"}
                                    </Badge>
                                </TableCell>

                                <TableCell className="px-4 py-3 text-right">
                                    <DropdownMenu>
                                        <DropdownMenuTrigger
                                            disabled={submitting}
                                            render={
                                                <Button
                                                    variant="ghost"
                                                    size="icon-sm"
                                                    type="button"
                                                    aria-label={`Actions for ${department.name}`}
                                                />
                                            }
                                        >
                                            <Ellipsis aria-hidden="true" />
                                        </DropdownMenuTrigger>

                                        <DropdownMenuContent
                                            align="end"
                                            className="w-44"
                                        >
                                            <DropdownMenuItem
                                                disabled={submitting}
                                                onClick={() => onEdit(department)}
                                            >
                                                <Pencil aria-hidden="true" />
                                                Edit department
                                            </DropdownMenuItem>

                                            <DropdownMenuSeparator />

                                            <DropdownMenuItem
                                                disabled={submitting}
                                                variant={
                                                    department.is_active
                                                        ? "destructive"
                                                        : "default"
                                                }
                                                onClick={() =>{
                                                    
                                                    onStatusChange(department)
                                                }}
                                            >
                                                {department.is_active ? (
                                                    <>
                                                        <Ban aria-hidden="true" />
                                                        Deactivate
                                                    </>
                                                ) : (
                                                    <>
                                                        <CircleCheck aria-hidden="true" />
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
        </div>
    );
};

export default DepartmentTable;