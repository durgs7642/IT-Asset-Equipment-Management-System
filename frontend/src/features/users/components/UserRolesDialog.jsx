import { useId, useState } from "react";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog.jsx";

import { Button } from "@/components/ui/button.jsx";
import { Label } from "@/components/ui/label.jsx";

import { TriangleAlert } from "lucide-react";
import {
    roleCodes,
    roleNames,
} from "@/components/layout/navigation.js";

const roleDescriptions = {
    ADMIN: "Administrative and system management access",
    IT_MANAGER: "Manage inventory and IT operations",
    IT_SUPPORT: "Handle maintenance and equipment support",
    EMPLOYEE: "Access personal assets and equipment requests",
};

const UserRolesDialog = ({
    open,
    onOpenChange,
    user,
    submitting = false,
    onSubmit,
}) => {
    const formId = useId();

    const originalRoles = user?.roles ?? [];
    const [selectedRoles, setSelectedRoles] = useState(
        ()=> [...originalRoles]
    );

    const [error, setError] = useState("");

    const hasChanges = selectedRoles.length !== originalRoles.length || 
                       selectedRoles.some(
                        (role) => !originalRoles.includes(role)
                       );

    const isAddingAdmin = selectedRoles.includes("ADMIN") && !originalRoles.includes("ADMIN");

    const isRemovingAdmin = originalRoles.includes("ADMIN") && !selectedRoles.includes("ADMIN");

    const handleRoleChange = (role, checked) => {
        setSelectedRoles((previous) => 
            checked ? [...new Set([...previous, role])] : previous.filter(
                (assignedRole) => assignedRole !== role
            ));
            setError("");
    };

    const handleOpenChange = (nextOpen) => {
        if(submitting) return;
        onOpenChange(nextOpen);
    }

    const handleSubmit = async (event) => {
        event.preventDefault();
        if(submitting || !user || !hasChanges) return ;

        setError("");

        if(selectedRoles.length === 0) {
            setError("At least one role must be assigned");
            return ;
        }

        try{
            const result = await onSubmit(selectedRoles);

            if(!result.success) {
                const roleErrors = result.error?.roles ;

                setError(
                    Array.isArray(roleErrors) && roleErrors.length > 0 ? roleErrors.join(" ") : result.message || "Failed to update employee roles"
                );
            }
        } catch {
            setError("An unexpected error occured. Please try again");
        }
    };

    if(!user) return null;

    return (
        <Dialog
            open={open} onOpenChange={handleOpenChange}
        >
            <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md"
                           showCloseButton={!submitting}
            >
                <DialogHeader>
                    <DialogTitle>
                        Manage Roles
                    </DialogTitle>

                    <DialogDescription>
                        Update the access roles assigned to this employee
                    </DialogDescription>

                    <div className="space-y-1 rounded-lg border bg-muted/30 p-3">
                        <p className="font-medium text-foreground">
                            {user.full_name}
                        </p>

                        <p className="break-all text-sm text-muted-foreground">
                            {user.email}
                        </p>

                        {user.employee_code && (
                            <p className="text-xs text-muted-foreground">
                                {user.employee_code}
                            </p>
                        )}
                    </div>
                </DialogHeader>

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-4"
                        aria-busy={submitting}
                    >

                        
                        <fieldset
                            disabled={submitting}
                            className="space-y-3"
                            aria-describedby={`${formId}-role-count`}
                        >
                            <legend className="text-sm font-medium">
                                Assign roles *
                            </legend>

                            <div className="divide-y rounded-lg border">

                                {roleCodes.map((role) => (
                                    <div
                                        key={role}
                                        className="flex items-start gap-3 p-3"
                                    >
                                        <input
                                            id={`${formId}-${role}`}
                                            type="checkbox"
                                            checked={selectedRoles.includes(role)}
                                            onChange={(event) =>
                                                handleRoleChange(
                                                    role,
                                                    event.target.checked
                                                )
                                            }
                                            className="mt-0.5 size-4 shrink-0 accent-primary"
                                        />

                                        <div className="min-w-0 space-y-1">

                                            <Label
                                                htmlFor={`${formId}-${role}`}
                                                className="cursor-pointer"
                                            >
                                                {roleNames[role] || role}
                                            </Label>

                                            <p className="text-xs leading-relaxed text-muted-foreground">
                                                {roleDescriptions[role]}
                                            </p>

                                        </div>
                                    </div>
                                ))}

                            </div>

                            <p
                                id={`${formId}-role-count`}
                                className="text-xs text-muted-foreground"
                                aria-live="polite"
                            >
                                {selectedRoles.length} role(s) selected
                            </p>

                            {selectedRoles.length === 0 && (
                                <p className="text-sm text-destructive">
                                    At least one role must be assigned.
                                </p>
                            )}

                        </fieldset>


                        ]
                        {(isAddingAdmin || isRemovingAdmin) && (
                            <div className="flex items-start gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 p-3">

                                <TriangleAlert
                                    aria-hidden="true"
                                    className="mt-0.5 size-4 shrink-0 text-amber-600"
                                />

                                <p className="text-xs leading-relaxed text-foreground">
                                    {isAddingAdmin
                                        ? "Administrator access grants elevated system permissions."
                                        : "Removing the Administrator role will revoke administrative permissions unless it is assigned again."}
                                </p>

                            </div>
                        )}


                        
                        {error && (
                            <div
                                role="alert"
                                className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
                            >
                                {error}
                            </div>
                        )}


                        <DialogFooter>

                            <Button
                                type="button"
                                variant="outline"
                                disabled={submitting}
                                onClick={() => handleOpenChange(false)}
                            >
                                Cancel
                            </Button>

                            <Button
                                type="submit"
                                disabled={
                                    submitting ||
                                    !hasChanges ||
                                    selectedRoles.length === 0
                                }
                            >
                                {submitting
                                    ? "Saving..."
                                    : "Save Roles"}
                            </Button>

                        </DialogFooter>

                    </form>
            </DialogContent>
        </Dialog>
    );
};

export default UserRolesDialog;