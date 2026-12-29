import {
    Ellipsis,
    Eye,
    Pencil,
    Archive,
} from "lucide-react";

import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";

import { Badge } from "@/components/ui/badge.jsx";

import { Button } from "@/components/ui/button.jsx";

import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu.jsx";

import {
    ASSET_STATUS_LABELS,
    ASSET_CONDITION_LABELS,
    ASSET_STATUS_STYLES,
    ASSET_CONDITION_STYLES,
    formatAssetDate,
    getWarrantyInfo,
} from "../utils/assetUtils.js";


const AssetTable = ({
    assets = [],
    canManageAssets = false,
    submitting = false,
    onView,
    onEdit,
    onRetire,
}) => {

    return (

        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>Asset</TableHead>
                    <TableHead>Serial Number</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Condition</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Warranty</TableHead>
                    <TableHead className="text-right">
                        Actions
                    </TableHead>
              </TableRow>
            </TableHeader>


            <TableBody>
                {assets.length === 0 ? (

                    <TableRow>
                        <TableCell colSpan={7} className="h-24 text-center text-muted-foreground">
                            No assets found.
                        </TableCell>
                    </TableRow>

                ) : (

                    assets.map((asset) => {
                        const warranty = getWarrantyInfo( asset.warranty_expiry_date);

                        const canEdit =  canManageAssets && asset.status !== "RETIRED";

                        const canRetire = canManageAssets && asset.status === "AVAILABLE";

                        return (

                            <TableRow key={asset.id}>

                                <TableCell>
                                    <div className="flex flex-col gap-1">
                                        <span className="font-medium">
                                            {asset.name}
                                        </span>

                                        <span className="text-xs text-muted-foreground">
                                            {asset.asset_code}
                                        </span>
                                    </div>
                                </TableCell>


                                <TableCell>
                                    <span className="text-sm">
                                        {asset.serial_number}
                                    </span>
                                </TableCell>

                                <TableCell>

                                    <div className="flex flex-col gap-1">
                                        <span>
                                            {asset.category_name || "—"}
                                        </span>

                                        {asset.category_is_active === false && (

                                            <span className="text-xs text-muted-foreground">
                                                Inactive category
                                            </span>
                                        )}

                                    </div>

                                </TableCell>

                                <TableCell>

                                    <Badge
                                        variant="outline"
                                        className={ ASSET_CONDITION_STYLES[ asset.condition] || ""}>
                                        {
                                            ASSET_CONDITION_LABELS[asset.condition] || asset.condition
                                        }
                                    </Badge>

                                </TableCell>


                                <TableCell>
                                    <Badge
                                        variant="outline" className={
                                            ASSET_STATUS_STYLES[asset.status] || ""
                                        }
                                    >
                                        {
                                            ASSET_STATUS_LABELS[asset.status] || asset.status
                                        }
                                    </Badge>
                                </TableCell>


                                <TableCell>
                                    <div className="flex flex-col gap-1">
                                        <span className="text-sm">
                                            {
                                                formatAssetDate( asset.warranty_expiry_date)
                                            }
                                        </span>

                                        <span
                                            className={ `text-xs ${warranty.className}`}>
                                            {warranty.label}
                                        </span>
                                    </div>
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
                                                    aria-label={ `Actions for ${asset.asset_code}`}
                                                />
                                            }
                                        >
                                            <Ellipsis className="size-4" />
                                        </DropdownMenuTrigger>

                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => onView(asset)}>
                                                <Eye className="size-4" />
                                                View Details
                                            </DropdownMenuItem>

                                            {canEdit && (

                                                <DropdownMenuItem onClick={() => onEdit(asset)}>
                                                    <Pencil className="size-4" />
                                                    Edit Asset
                                                </DropdownMenuItem>
                                            )}

                                            {canRetire && (
                                                <>
                                                    <DropdownMenuSeparator />
                                                    <DropdownMenuItem
                                                        variant="destructive"
                                                        onClick={() => onRetire(asset)}
                                                    >
                                                        <Archive className="size-4" />

                                                        Retire Asset
                                                    </DropdownMenuItem>
                                                </>
                                            )}

                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        );
                    })
                )}
            </TableBody>
        </Table>
    );
};


export default AssetTable;