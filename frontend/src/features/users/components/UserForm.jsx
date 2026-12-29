import { useId, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog.jsx";

import {
    Select,
    SelectContent, 
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select.jsx";

import { Input } from "@/components/ui/input.jsx";
import { Label } from "@/components/ui/label.jsx";
import { Button } from "@/components/ui/button.jsx";

import {
    roleCodes,
    roleNames,
} from "@/components/layout/navigation.js";


const NO_DEPARTMENT = "none";

const MAX_NAME_LENGTH = 160;
const MAX_EMPLOYEE_CODE_LENGTH = 50;
const MAX_EMAIL_LENGTH = 254;
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72;

const validateForm = (values, isEditMode) => {
    const errors = {}
    if(!values.full_name.trim()) {
        errors.full_name = "Employees name is required";
    } else if( values.full_name.trim().length > MAX_NAME_LENGTH) {
        errors.full_name = "Employee name cannot exceed 160 characters";
    }

    if(values.employee_code.trim().length > MAX_EMPLOYEE_CODE_LENGTH) {
        errors.employee_code = "Employee code cannot exceed 50 characters";
    }

    const email = values.email.trim();
    
    if(!email) {
        errors.email = "Email address is required";
    }else if (email.length > MAX_EMAIL_LENGTH) {
        errors.email = "Email cannot exceed 254 characters";

    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){
        errors.email = "Enter a valid email address";
    }

    if(!isEditMode) {
        if(values.password.length < MIN_PASSWORD_LENGTH) {
            errors.password = "Password must contain at least 8 characters";
        } else if (new TextEncoder().encode(values.password).length > MAX_PASSWORD_BYTES) {
            errors.password = "Password must not exceed 72 UTF-8 bytes";
        }

        if(values.roles.length === 0) {
            errors.roles = "At least one role must be assigned";
        }

    }
    return errors;
}


const UserForm = ({
    open,
    onOpenChange,
    user = null,
    departments = [],
    submitting = false,
    onSubmit,
}) => {
    const formId = useId();
    const isEditMode = Boolean(user);
    const [values, setValues] = useState({
        employee_code: user?.employee_code ?? "",
        full_name: user?.full_name ?? "",
        email: user?.email ?? "",
        password: "",
        department_id: user?.department_id ?? NO_DEPARTMENT,
        roles: user?.roles ?? ["EMPLOYEE"],
    });

    const [fieldErrors, setFieldErrors] = useState({});
    const [submitError, setSubmitError] = useState("");

    const availableDepartments = departments.filter(
        (department) => department.is_active || (isEditMode && department.id === user.department_id)
    );


    const departmentOptions = [
        {
            value: NO_DEPARTMENT,
            label: "No department",
        },
        ...availableDepartments.map((department) => ({
            value: department.id,
            label: department.is_active ? department.name : `${department.name} (Inactive)`,
        })),
    ];

    const handleFieldChange = (field, value) => {
        setValues((previous) => ({
            ...previous,
            [field]: value,
        }));

        setFieldErrors((previous) => ({
            ...previous,
            [field]: undefined,
        }));

        setSubmitError("");
    };


    const handleRoleChange = (role, checked) => {
        setValues((previous) => ({
            ...previous,
            roles: checked 
                ? [...new Set([...previous.roles, role])]
                : previous.roles.filter(
                    (assignedRole) => assignedRole !== role
                ),
        }));


        setFieldErrors((previous) => ({
            ...previous,
            roles: undefined,
        }));

        setSubmitError("");
    };


    const handleOpenChange = (nextOpen) => {
        if(submitting) return ;

        onOpenChange(nextOpen);
    }

    const handleSubmit = async (event) => {
        event.preventDefault();
        if(submitting) return ;

        setFieldErrors({});
        setSubmitError("");

        const validationErrors = validateForm(
            values,
            isEditMode
        );

        if(Object.keys(validationErrors).length > 0){
            setFieldErrors(validationErrors);
            return ;
        }


        const payload = {
            employee_code: values.employee_code.trim() || null,
            full_name: values.full_name.trim(),
            email: values.email.trim().toLowerCase(),
            department_id: values.department_id === NO_DEPARTMENT ? null : values.department_id,
        };

        if(!isEditMode) {
            payload.password = values.password;
            payload.roles = values.roles;
        }

        try {
            const result = await onSubmit(payload);

            if (!result.success) {
                const backendErrors = Object.fromEntries(
                    Object.entries(result.errors || {}).map(
                        ([field, messages]) => [
                            field,
                            Array.isArray(messages)
                                ? messages.join(" ")
                                : messages,
                        ]
                    )
                );

                setFieldErrors(backendErrors);

                setSubmitError(
                    result.message ||
                    "Failed to save employee."
                );
            }
        } catch {
            setSubmitError(
                "An unexpected error occurred. Please try again."
            );
        }
    };


    return (
        <Dialog
            open={open}
            onOpenChange={handleOpenChange}
        >
            <DialogContent
                className="max-h-[90dvh] overflow-y-auto sm:max-w-lg"
                showCloseButton={!submitting}
            >
                <DialogHeader>
                    <DialogTitle>
                        {isEditMode
                            ? "Edit Employee"
                            : "Add Employee"}
                    </DialogTitle>

                    <DialogDescription>
                        {isEditMode
                            ? "Update existing employee information."
                            : "Create a new employee account and assign access roles."}
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-4"
                    noValidate
                    aria-busy={submitting}
                >

                    
                    <div className="space-y-2">
                        <Label htmlFor={`${formId}-name`}>
                            Full name *
                        </Label>

                        <Input
                            id={`${formId}-name`}
                            name="full_name"
                            value={values.full_name}
                            onChange={(event) =>
                                handleFieldChange(
                                    "full_name",
                                    event.target.value
                                )
                            }
                            placeholder="Enter full name"
                            maxLength={MAX_NAME_LENGTH}
                            disabled={submitting}
                            autoComplete="name"
                            required
                            aria-invalid={Boolean(
                                fieldErrors.full_name
                            )}
                            aria-describedby={
                                fieldErrors.full_name
                                    ? `${formId}-name-error`
                                    : undefined
                            }
                        />

                        {fieldErrors.full_name && (
                            <p
                                id={`${formId}-name-error`}
                                className="text-sm text-destructive"
                            >
                                {fieldErrors.full_name}
                            </p>
                        )}
                    </div>


                    
                    <div className="space-y-2">
                        <Label htmlFor={`${formId}-code`}>
                            Employee code
                        </Label>

                        <Input
                            id={`${formId}-code`}
                            name="employee_code"
                            value={values.employee_code}
                            onChange={(event) =>
                                handleFieldChange(
                                    "employee_code",
                                    event.target.value
                                )
                            }
                            placeholder="e.g. EMP001"
                            maxLength={MAX_EMPLOYEE_CODE_LENGTH}
                            disabled={submitting}
                            aria-invalid={Boolean(
                                fieldErrors.employee_code
                            )}
                            aria-describedby={
                                fieldErrors.employee_code
                                    ? `${formId}-code-error`
                                    : undefined
                            }
                        />

                        {fieldErrors.employee_code && (
                            <p
                                id={`${formId}-code-error`}
                                className="text-sm text-destructive"
                            >
                                {fieldErrors.employee_code}
                            </p>
                        )}
                    </div>


                    
                    <div className="space-y-2">
                        <Label htmlFor={`${formId}-email`}>
                            Email address *
                        </Label>

                        <Input
                            id={`${formId}-email`}
                            name="email"
                            type="email"
                            value={values.email}
                            onChange={(event) =>
                                handleFieldChange(
                                    "email",
                                    event.target.value
                                )
                            }
                            placeholder="employee@example.com"
                            maxLength={MAX_EMAIL_LENGTH}
                            disabled={submitting}
                            autoComplete="email"
                            required
                            aria-invalid={Boolean(
                                fieldErrors.email
                            )}
                            aria-describedby={
                                fieldErrors.email
                                    ? `${formId}-email-error`
                                    : undefined
                            }
                        />

                        {fieldErrors.email && (
                            <p
                                id={`${formId}-email-error`}
                                className="text-sm text-destructive"
                            >
                                {fieldErrors.email}
                            </p>
                        )}
                    </div>


                    
                    {!isEditMode && (
                        <div className="space-y-2">
                            <Label htmlFor={`${formId}-password`}>
                                Password *
                            </Label>

                            <Input
                                id={`${formId}-password`}
                                name="password"
                                type="password"
                                value={values.password}
                                onChange={(event) =>
                                    handleFieldChange(
                                        "password",
                                        event.target.value
                                    )
                                }
                                placeholder="Enter password"
                                autoComplete="new-password"
                                disabled={submitting}
                                required
                                aria-invalid={Boolean(
                                    fieldErrors.password
                                )}
                                aria-describedby={`${formId}-password-hint${fieldErrors.password
                                        ? ` ${formId}-password-error`
                                        : ""
                                    }`}
                            />

                            <p
                                id={`${formId}-password-hint`}
                                className="text-xs text-muted-foreground"
                            >
                                Minimum 8 characters and maximum
                                72 UTF-8 bytes.
                            </p>

                            {fieldErrors.password && (
                                <p
                                    id={`${formId}-password-error`}
                                    className="text-sm text-destructive"
                                >
                                    {fieldErrors.password}
                                </p>
                            )}
                        </div>
                    )}


                    
                    <div className="space-y-2">
                        <Label htmlFor={`${formId}-department`}>
                            Department
                        </Label>

                        <Select
                            items={departmentOptions}
                            value={values.department_id}
                            onValueChange={(value) =>
                                handleFieldChange(
                                    "department_id",
                                    value ?? NO_DEPARTMENT
                                )
                            }
                            disabled={submitting}
                        >
                            <SelectTrigger
                                id={`${formId}-department`}
                                className="w-full"
                                aria-invalid={Boolean(
                                    fieldErrors.department_id
                                )}
                                aria-describedby={
                                    fieldErrors.department_id
                                        ? `${formId}-department-error`
                                        : undefined
                                }
                            >
                                <SelectValue placeholder="Select department" />
                            </SelectTrigger>

                            <SelectContent>
                                {departmentOptions.map((option) => (
                                    <SelectItem
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        {fieldErrors.department_id && (
                            <p
                                id={`${formId}-department-error`}
                                className="text-sm text-destructive"
                            >
                                {fieldErrors.department_id}
                            </p>
                        )}
                    </div>


                    
                    {!isEditMode && (
                        <fieldset
                            disabled={submitting}
                            className="space-y-2"
                            aria-describedby={
                                fieldErrors.roles
                                    ? `${formId}-roles-error`
                                    : undefined
                            }
                        >
                            <legend className="text-sm font-medium">
                                Assign roles *
                            </legend>

                            <div className="grid gap-3 rounded-lg border p-3">
                                {roleCodes.map((role) => (
                                    <div
                                        key={role}
                                        className="flex items-center gap-3"
                                    >
                                        <input
                                            id={`${formId}-${role}`}
                                            type="checkbox"
                                            checked={values.roles.includes(role)}
                                            onChange={(event) =>
                                                handleRoleChange(
                                                    role,
                                                    event.target.checked
                                                )
                                            }
                                            className="size-4 rounded border-input accent-primary"
                                        />

                                        <Label
                                            htmlFor={`${formId}-${role}`}
                                            className="cursor-pointer"
                                        >
                                            {roleNames[role] || role}
                                        </Label>
                                    </div>
                                ))}
                            </div>

                            <p className="text-xs text-muted-foreground">
                                {values.roles.length} role(s) selected
                            </p>

                            {fieldErrors.roles && (
                                <p
                                    id={`${formId}-roles-error`}
                                    className="text-sm text-destructive"
                                >
                                    {fieldErrors.roles}
                                </p>
                            )}
                        </fieldset>
                    )}


                    
                    {submitError && (
                        <div
                            role="alert"
                            className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
                        >
                            {submitError}
                        </div>
                    )}


                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={submitting}
                            onClick={() =>
                                handleOpenChange(false)
                            }
                        >
                            Cancel
                        </Button>

                        <Button
                            type="submit"
                            disabled={submitting}
                        >
                            {submitting
                                ? "Saving..."
                                : isEditMode
                                    ? "Save Changes"
                                    : "Create Employee"}
                        </Button>
                    </DialogFooter>

                </form>
            </DialogContent>
        </Dialog>
    );
};

export default UserForm;