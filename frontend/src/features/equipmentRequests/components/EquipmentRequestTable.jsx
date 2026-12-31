import {
    Eye,
    MoreHorizontal,
    CheckCircle2,
    XCircle,
    Ban,
    ClipboardList,
} from "lucide-react";

import {
    Table,
    TableHeader,
    TableBody,
    TableHead,
    TableRow,
    TableCell,
} from "@/components/ui/table.jsx";

import { Badge } from "@/components/ui/badge.jsx";
import { Button } from "@/components/ui/button.jsx";

import EquipmentRequestStatusBadge from "./EquipmentRequestStatusBadge.jsx";

import { getRequestTypeLabel, formatDate} from "../utils/equipmentRequestUtils.js";

import {
    DropdownMenu,
    DropdownMenuTrigger,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu.jsx";



const RequestActions = ({
    request,
    submitting,
    canApprove,
    canReject,
    canCancel,
    onView,
    onApprove,
    onReject,
    onCancel,
}) => {

    const hasMutationActions = canApprove || canReject || canCancel;

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`Actions for ${request.title}`}
                    />
                }
            >
                <MoreHorizontal className="size-4" />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-48" >

                <DropdownMenuItem onClick={() => onView(request)}>
                    <Eye className="size-4" />
                    View Details
                </DropdownMenuItem>

                {hasMutationActions && (
                    <DropdownMenuSeparator />
                )}

                {canApprove && (
                    <DropdownMenuItem
                        disabled={submitting}
                        onClick={() => onApprove(request)}
                    >
                        <CheckCircle2 className="size-4 text-emerald-600" />
                        Approve Request
                    </DropdownMenuItem>
                )}

                {canReject && (

                    <DropdownMenuItem
                        variant="destructive"
                        disabled={submitting}
                        onClick={() => onReject(request)}
                    >
                        <XCircle className="size-4" />
                        Reject Request
                    </DropdownMenuItem>
                )}

                {canCancel && (
                    <DropdownMenuItem
                        variant="destructive"
                        disabled={submitting}
                        onClick={() => onCancel(request)}
                    >
                        <Ban className="size-4" />
                        Cancel Request
                    </DropdownMenuItem>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};


const EquipmentRequestTable = ({
    requests = [],
    canViewAllRequests = false,
    submitting = false,
    canApproveRequest,
    canRejectRequest,
    canCancelRequest,
    onView,
    onApprove,
    onReject,
    onCancel,
}) => {

    const columnCount = canViewAllRequests ? 8 : 7;
    return (
        <div className="overflow-hidden rounded-lg border">
            <Table>
                <TableHeader>
                    <TableRow className="bg-muted/50">
                        <TableHead>
                            Request
                        </TableHead>

                        <TableHead>
                            Type
                        </TableHead>

                        <TableHead>
                            Category
                        </TableHead>

                        {canViewAllRequests && (
                            <TableHead>
                                Requested By
                            </TableHead>
                        )}

                        <TableHead className="text-center">
                            Quantity
                        </TableHead>

                        <TableHead>
                            Status
                        </TableHead>

                        <TableHead>
                            Requested On
                        </TableHead>

                        <TableHead className="w-16 text-right">
                            Actions
                        </TableHead>
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {requests.length === 0 ? (
                        <TableRow>
                            <TableCell
                                colSpan={columnCount}
                                className="h-48"
                            >
                              <div className="flex flex-col items-center justify-center gap-2">

                                    <div className="rounded-full bg-muted p-3">

                                        <ClipboardList className="size-6 text-muted-foreground" />

                                    </div>

                                    <p className="font-medium">
                                        No equipment requests found
                                    </p>

                                    <p className="text-sm text-muted-foreground">
                                        There are no requests to display.
                                    </p>
                                </div>
                            </TableCell>
                        </TableRow>
                    ) : (

                        requests.map((request) => (
                            <TableRow key={request.id}>

                                <TableCell>
                                    <div className="flex min-w-44 flex-col gap-1">
                                        <span
                                            className="max-w-64 truncate font-medium"
                                            title={request.title}
                                        >
                                            {request.title}
                                        </span>

                                        <span
                                            className="max-w-44 truncate font-mono text-xs text-muted-foreground"
                                            title={request.request_code}
                                        >
                                            {request.request_code}
                                        </span>
                                    </div>
                                </TableCell>

                                <TableCell>

                                    <Badge variant="secondary" className="whitespace-nowrap"
                                    >
                                        {getRequestTypeLabel(request.request_type)}

                                    </Badge>

                                </TableCell>

                                <TableCell>

                                    <span className="text-sm">
                                        {request.category_name ||
                                            "Unknown Category"}
                                    </span>

                                </TableCell>

                                {canViewAllRequests && (

                                    <TableCell>

                                        <div className="flex min-w-36 flex-col gap-1">

                                            <span className="font-medium">
                                                {request.requester_name ||
                                                    "Unknown User"}
                                            </span>

                                            {request.requester_email && (

                                                <span className="text-xs text-muted-foreground">
                                                    {request.requester_email}
                                                </span>

                                            )}

                                        </div>

                                    </TableCell>

                                )}

                                <TableCell className="text-center font-medium tabular-nums">
                                    {request.quantity}
                                </TableCell>

                                <TableCell>
                                    <EquipmentRequestStatusBadge
                                        status={request.status}
                                    />

                                </TableCell>

                                <TableCell className="whitespace-nowrap text-sm text-muted-foreground">
                                    {formatDate(request.created_at)}
                                </TableCell>


                                <TableCell className="text-right">

                                    <RequestActions
                                        request={request}
                                        submitting={submitting}
                                        canApprove={ canApproveRequest?.(request) ?? false }
                                        canReject={ canRejectRequest?.(request) ?? false}
                                        canCancel={ canCancelRequest?.(request)?? false }
                                        onView={onView}
                                        onApprove={onApprove}
                                        onReject={onReject}
                                        onCancel={onCancel}
                                    />

                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </div>
    );
};

export default EquipmentRequestTable;