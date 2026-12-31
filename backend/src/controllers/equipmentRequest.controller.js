import { z } from "zod";

import {
    equipmentRequestIdSchema,
    createEquipmentRequestSchema,
    approveEquipmentRequestSchema,
    rejectEquipmentRequestSchema,
    cancelEquipmentRequestSchema,
} from "../validators/equipmentRequest.validator.js";

import {
    getEquipmentRequests,
    getMyEquipmentRequests,
    getEquipmentRequest,
    addEquipmentRequest,
    approveRequest,
    rejectRequest,
    cancelRequest,
} from "../services/equipmentRequest.service.js";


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
            message: "An equipment request with the same unique information already exists.",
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
            message: "Equipment request data violates a database constraint.",
        });
    }


    console.error("Equipment request controller error:", error);

    return res.status(500).json({
        success: false,
        message: "An unexpected error occurred.",
    });
};


export const getAllEquipmentRequests = async (req, res) => {

    try {
        const requests = await getEquipmentRequests( req.user);
        return res.status(200).json({
            success: true,
            data: requests,
        });

    } catch (error) {
        return handleControllerError(res, error);
    }
};


export const getOwnEquipmentRequests = async (req, res) => {
    try {
        const requests = await getMyEquipmentRequests( req.user);
        return res.status(200).json({
            success: true,
            data: requests,
        });

    } catch (error) {
        return handleControllerError(res, error);
    }
};


export const getEquipmentRequestDetails = async (req, res) => {
    try {
        const paramsResult = equipmentRequestIdSchema.safeParse(req.params);
        if (!paramsResult.success) {
            return handleValidationError(
                res,
                paramsResult.error
            );
        }


        const request = await getEquipmentRequest(
            paramsResult.data.id,
            req.user
        );


        return res.status(200).json({
            success: true,
            data: request,
        });

    } catch (error) {
        return handleControllerError(res, error);
    }
};


export const createNewEquipmentRequest = async (req, res) => {

    try {
        const bodyResult = createEquipmentRequestSchema.safeParse(req.body);
        if (!bodyResult.success) {
            return handleValidationError(
                res,
                bodyResult.error
            );
        }


        const request = await addEquipmentRequest(
            bodyResult.data,
            req.user
        );


        return res.status(201).json({
            success: true,
            message: "Equipment request submitted successfully.",
            data: request,
        });

    } catch (error) {
        return handleControllerError(res, error);
    }
};


export const approveEquipmentRequestDetails = async (req, res) => {
    try {
        const paramsResult = equipmentRequestIdSchema.safeParse(req.params);
        if (!paramsResult.success) {
            return handleValidationError(
                res,
                paramsResult.error
            );
        }

        const bodyResult = approveEquipmentRequestSchema.safeParse( req.body ?? {});

        if (!bodyResult.success) {
            return handleValidationError(
                res,
                bodyResult.error
            );
        }


        const request = await approveRequest(
            paramsResult.data.id,
            bodyResult.data,
            req.user
        );


        return res.status(200).json({
            success: true,
            message: "Equipment request approved successfully.",
            data: request,
        });

    } catch (error) {

        return handleControllerError(res, error);
    }
};


export const rejectEquipmentRequestDetails = async (req, res) => {

    try {
        const paramsResult = equipmentRequestIdSchema.safeParse(req.params);
        if (!paramsResult.success) {
            return handleValidationError(
                res,
                paramsResult.error
            );
        }


        const bodyResult = rejectEquipmentRequestSchema.safeParse(req.body);
        if (!bodyResult.success) {
            return handleValidationError(
                res,
                bodyResult.error
            );
        }


        const request = await rejectRequest(
            paramsResult.data.id,
            bodyResult.data,
            req.user
        );


        return res.status(200).json({
            success: true,
            message: "Equipment request rejected successfully.",
            data: request,
        });

    } catch (error) {
        return handleControllerError(res, error);
    }
};


export const cancelEquipmentRequestDetails = async (req, res) => {

    try {
        const paramsResult = equipmentRequestIdSchema.safeParse(req.params);

        if (!paramsResult.success) {
            return handleValidationError(
                res,
                paramsResult.error
            );
        }


        const bodyResult = cancelEquipmentRequestSchema.safeParse( req.body ?? {});

        if (!bodyResult.success) {
            return handleValidationError(
                res,
                bodyResult.error
            );
        }


        const request = await cancelRequest(
            paramsResult.data.id,
            req.user
        );


        return res.status(200).json({
            success: true,
            message: "Equipment request cancelled successfully.",
            data: request,
        });

    } catch (error) {

        return handleControllerError(res, error);
    }
};