import { z } from "zod";

import {
    assetAssignmentIdSchema,
    createAssetAssignmentSchema,
    handoverAssetAssignmentSchema,
    cancelAssetAssignmentSchema,
} from "../validators/assetAssignment.validator.js";

import {
    getAssetAssignments,
    getMyAssetAssignments,
    getAssetAssignment,
    allocateAsset,
    handoverAsset,
    cancelAssetAllocation,
    getAssignableEmployees
} from "../services/assetAssignment.service.js";

const handleValidationError = (res, error) => {
    const { fieldErrors, formErrors } = z.flattenError(error);

    return res.status(400).json({
        success: false,
        message: formErrors[0] || "Validation failed.",
        errors: fieldErrors,
    });
};

const handleControllerError = (res, error) => {
    if ([400, 401, 403, 404, 409].includes(error.statusCode)) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
        });
    }

    if (error.code === "23505") {
        return res.status(409).json({
            success: false,
            message: error.constraint === "idx_asset_assignments_open_asset"
                ? "This asset already has an open assignment."
                : "An asset assignment with the same unique information already exists.",
        });
    }

    if (error.code === "23503") {
        return res.status(409).json({
            success: false,
            message: "A referenced record is no longer available.",
        });
    }

    if (error.code === "23514") {
        return res.status(400).json({
            success: false,
            message: "Asset assignment data violates a database constraint.",
        });
    }

    if (["40001", "40P01"].includes(error.code)) {
        return res.status(409).json({
            success: false,
            message: "A concurrent operation occurred. Please refresh and try again.",
        });
    }

    console.error("Asset assignment controller error:", error);

    return res.status(500).json({
        success: false,
        message: "An unexpected error occurred.",
    });
};

export const getAllAssetAssignments = async (req, res) => {
    try {
        const assignments = await getAssetAssignments(req.user);

        return res.status(200).json({
            success: true,
            data: assignments,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const getMyAssignments = async (req, res) => {
    try {
        const assignments = await getMyAssetAssignments(req.user);

        return res.status(200).json({
            success: true,
            data: assignments,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const getAssetAssignmentDetails = async (req, res) => {
    try {
        const paramsResult = assetAssignmentIdSchema.safeParse(req.params);

        if (!paramsResult.success) {
            return handleValidationError(res, paramsResult.error);
        }

        const assignment = await getAssetAssignment(
            paramsResult.data.id,
            req.user
        );

        return res.status(200).json({
            success: true,
            data: assignment,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const createNewAssetAssignment = async (req, res) => {
    try {
        const bodyResult = createAssetAssignmentSchema.safeParse(req.body);

        if (!bodyResult.success) {
            return handleValidationError(res, bodyResult.error);
        }

        const assignment = await allocateAsset(
            bodyResult.data,
            req.user
        );

        return res.status(201).json({
            success: true,
            message: "Asset allocated successfully.",
            data: assignment,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const completeAssetHandover = async (req, res) => {
    try {
        const paramsResult = assetAssignmentIdSchema.safeParse(req.params);

        if (!paramsResult.success) {
            return handleValidationError(res, paramsResult.error);
        }

        const bodyResult = handoverAssetAssignmentSchema.safeParse(req.body ?? {});

        if (!bodyResult.success) {
            return handleValidationError(res, bodyResult.error);
        }

        const assignment = await handoverAsset(
            paramsResult.data.id,
            bodyResult.data,
            req.user
        );

        return res.status(200).json({
            success: true,
            message: "Asset handover completed successfully.",
            data: assignment,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const cancelPendingAssetAssignment = async (req, res) => {
    try {
        const paramsResult = assetAssignmentIdSchema.safeParse(req.params);

        if (!paramsResult.success) {
            return handleValidationError(res, paramsResult.error);
        }

        const bodyResult = cancelAssetAssignmentSchema.safeParse(req.body);

        if (!bodyResult.success) {
            return handleValidationError(res, bodyResult.error);
        }

        const assignment = await cancelAssetAllocation(
            paramsResult.data.id,
            bodyResult.data,
            req.user
        );

        return res.status(200).json({
            success: true,
            message: "Asset allocation cancelled successfully.",
            data: assignment,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};


export const getEligibleEmployees = async (req, res) => {
    try {
        const employees = await getAssignableEmployees(req.user);

        return res.status(200).json({
            success: true,
            data: employees,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};