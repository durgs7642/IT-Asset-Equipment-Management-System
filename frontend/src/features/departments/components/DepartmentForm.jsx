import { useId, useState } from "react";

import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog.jsx";

import {Input } from "@/components/ui/input.jsx";
import {Label} from "@/components/ui/label.jsx";
import { Button } from "@/components/ui/button.jsx";

const MAX_NAME_LENGTH = 120;

const DepartmentForm = ({
    open,
    onOpenChange,
    department = null,
    submitting = false,
    onSubmit,
}) => {
    const formId  = useId();

    const isEditMode = Boolean(department);

    const [name, setName] = useState(
        department?.name ?? ""
    );

    const [description, setDescription] = useState(
        department?.description ?? ""
      );

    const [nameError, setNameError] = useState("");
    const [submitError, setSubmitError] = useState("");

    const handleNameChange = (event) => {
        setName(event.target.value);
        setNameError("");
        setSubmitError("");
    }

    const handleDescriptionChange = (event) => {
        setDescription(event.target.value);
        setSubmitError("");
    }

    const handleOpenChange = (nextOpen) => {
        if(submitting) return ;
        onOpenChange(nextOpen);
    }


    const handleSubmit = async (event) => {
        event.preventDefault();

        if(submitting) return;
        setNameError("");
        setSubmitError("");

        const trimmedName = name.trim();
        const trimmedDescription = description.trim();

        if(!trimmedName){
            setNameError("Department name is required");
            return ;
        }

        if(trimmedName.length > MAX_NAME_LENGTH) {
            setNameError("Department name cannot exceed 120 characters");
            return ;
        }
        const payload = {
            name: trimmedName,
            description: trimmedDescription || null,
        };

        try {
            const result = await onSubmit(payload);
            console.log("Department submission result:", result);
            if (!result.success) {
                setSubmitError(
                    result.message || "Failed to save department."
                );
            }
        } catch(error) {
            console.error("Department submission error:", error);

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
                className="sm:max-w-md"
                showCloseButton={!submitting}
            >
                <DialogHeader>
                    <DialogTitle>
                        {isEditMode
                            ? "Edit Department"
                            : "Add Department"}
                    </DialogTitle>

                    <DialogDescription>
                        {isEditMode
                            ? "Update the selected department details."
                            : "Create a new organizational department."}
                    </DialogDescription>
                </DialogHeader>

                <form
                    onSubmit={handleSubmit}
                    className="grid gap-4"
                    noValidate
                    aria-busy={submitting}
                >
                    <div className="grid gap-2">
                        <Label htmlFor={`${formId}-name`}>
                            Department Name
                            <span className="text-destructive">*</span>
                        </Label>

                        <Input
                            id={`${formId}-name`}
                            name="name"
                            type="text"
                            placeholder="e.g. Information Technology"
                            value={name}
                            onChange={handleNameChange}
                            maxLength={MAX_NAME_LENGTH}
                            disabled={submitting}
                            required
                            aria-invalid={Boolean(nameError)}
                            aria-describedby={
                                nameError
                                    ? `${formId}-name-error`
                                    : `${formId}-name-hint`
                            }
                        />

                        {nameError ? (
                            <p
                                id={`${formId}-name-error`}
                                className="text-xs text-destructive"
                                role="alert"
                            >
                                {nameError}
                            </p>
                        ) : (
                            <p
                                id={`${formId}-name-hint`}
                                className="text-right text-xs text-muted-foreground"
                            >
                                {name.length}/{MAX_NAME_LENGTH} characters
                            </p>
                        )}
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor={`${formId}-description`}>
                            Description
                        </Label>

                        <textarea
                            id={`${formId}-description`}
                            name="description"
                            rows={4}
                            placeholder="Enter department description (optional)"
                            value={description}
                            onChange={handleDescriptionChange}
                            disabled={submitting}
                            className="w-full resize-y rounded-lg border border-input bg-transparent px-2.5 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-input/30"
                        />
                    </div>

                    {submitError && (
                        <p
                            role="alert"
                            className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
                        >
                            {submitError}
                        </p>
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
                            disabled={submitting}
                        >
                            {submitting
                                ? "Saving..."
                                : isEditMode
                                    ? "Save Changes"
                                    : "Create Department"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default DepartmentForm;
    
