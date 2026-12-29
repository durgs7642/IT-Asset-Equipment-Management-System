import {
    Users,
    Ellipsis,
    Eye,
    Pencil,
    ShieldCheck,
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

import { roleNames } from "@/components/layout/navigation";


const UserTable = ({
    users = [],
    submitting = false,
    onView,
    onEdit,
    onManageRoles,
    onStatusChange,
}) => {
    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Roles</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="w-20 text-right">
                        Actions
                    </TableHead>
                </TableRow>
            </TableHeader>

            <TableBody>
                {users.length === 0 ? (
                    <TableRow>
                        <TableCell
                            colSpan={5} className="h-48 text-center"
                        >
                            <div className="flex flex-col items-center gap-2">
                                <div className="rounded-full bg-muted p-3">
                                    <Users className="size-6 text-muted-foreground" />
                                </div>

                                <p className="font-medium">
                                    No employees found
                                </p>

                                <p className="text-sm text-muted-foreground">
                                    No employees match the current criteria.
                                </p>
                            </div>
                        </TableCell>
                    </TableRow>
                ) : (
                    users.map((user) => (
                        <TableRow key={user.id}>
                            <TableCell>
                                <div className="flex flex-col gap-1">
                                    <span className="font-medium">
                                        {user.full_name}
                                    </span>

                                    <span className="text-sm text-muted-foreground">
                                        {user.email}
                                    </span>

                                    <span className="text-xs text-muted-foreground">
                                        {user.employee_code || "No employee code"}
                                    </span>
                                </div>
                            </TableCell>


                            <TableCell>
                                {user.department_name ? (
                                    <span className="text-sm">
                                        {user.department_name}
                                    </span>
                                ) : (
                                    <span className="text-sm text-muted-foreground">
                                        Unassigned
                                    </span>
                                )}
                            </TableCell>


                            <TableCell>
                                <div className="flex max-w-60 flex-wrap gap-1.5">
                                    {user.roles?.length ? (
                                        user.roles.map((role) => (
                                            <Badge
                                                key={role}  variant="secondary"
                                            >
                                                {roleNames[role] || role}
                                            </Badge>
                                        ))
                                    ) : (
                                        <span className="text-sm text-muted-foreground">
                                            No roles assigned
                                        </span>
                                    )}
                                </div>
                            </TableCell>


                            <TableCell>
                                <Badge
                                    variant="outline"
                                    className={
                                        user.is_active
                                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-400"
                                            : "border-border bg-muted text-muted-foreground"
                                    }
                                >
                                    {user.is_active
                                        ? "Active"
                                        : "Inactive"}
                                </Badge>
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
                                                aria-label={`Actions for ${user.full_name}`}
                                            />
                                        }
                                    >
                                        <Ellipsis className="size-4" />
                                    </DropdownMenuTrigger>

                                    <DropdownMenuContent
                                        align="end" className="w-48"
                                    >
                                        <DropdownMenuItem
                                            onClick={() => onView(user)}
                                        >
                                            <Eye className="size-4" />
                                            View Details
                                        </DropdownMenuItem>

                                        <DropdownMenuItem
                                            onClick={() => onEdit(user)}
                                        >
                                            <Pencil className="size-4" />
                                            Edit Employee
                                        </DropdownMenuItem>

                                        <DropdownMenuItem
                                            onClick={() => onManageRoles(user)}
                                        >
                                            <ShieldCheck className="size-4" />
                                            Manage Roles
                                        </DropdownMenuItem>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem
                                            variant={
                                                user.is_active
                                                    ? "destructive"
                                                    : "default"
                                            }
                                            onClick={() => onStatusChange(user)}
                                        >
                                            {user.is_active ? (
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
    );
};

export default UserTable;