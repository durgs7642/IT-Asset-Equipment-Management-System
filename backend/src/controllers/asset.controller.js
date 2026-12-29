import { z } from "zod";

import {
    getAssets,
    getAsset,
    addAsset,
    editAsset,
    changeAssetStatus,
} from "../services/asset.service.js";

import {
    createAssetSchema,
    updateAssetSchema,
    updateAssetStatusSchema,
    assetIdSchema,
} from "../validators/asset.validator.js";


const handleValidationError = (res, error) => {

    const { fieldErrors, formErrors } = z.flattenError(error);

    return res.status(400).json({
        success: false,
        message: formErrors[0] || "Validation failed.",
        errors: fieldErrors,
    });
};


const handleControllerError = (res, error) => {

    if (
        error.code === "23505" &&
        error.constraint === "idx_assets_asset_code_lower"
    ) {
        return res.status(409).json({
            success: false,
            message: "An asset with this asset code already exists.",
        });
    }


    if (
        error.code === "23505" &&
        error.constraint === "idx_assets_serial_number_lower"
    ) {
        return res.status(409).json({
            success: false,
            message: "An asset with this serial number already exists.",
        });
    }


    if (error.code === "23503") {
        return res.status(409).json({
            success: false,
            message: "A referenced record is unavailable. Please refresh and try again.",
        });
    }


    if (
        error.code === "23514" &&
        error.constraint === "chk_assets_warranty_date"
    ) {
        return res.status(400).json({
            success: false,
            message: "Warranty expiry date cannot be before purchase date.",
            errors: {
                warranty_expiry_date: [
                    "Warranty expiry date cannot be before purchase date.",
                ],
            },
        });
    }


    if (error.code === "23514") {
        return res.status(400).json({
            success: false,
            message: "Asset data violates a validation constraint.",
        });
    }


    if ([400, 404, 409].includes(error.statusCode)) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
        });
    }



    console.error("Asset controller error:", error);

    return res.status(500).json({
        success: false,
        message: "An unexpected error occurred.",
    });
};



export const getAllAssets = async (req, res) => {

    try {

        const assets = await getAssets();

        return res.status(200).json({
            success: true,
            data: assets,
        });

    } catch (error) {
        return handleControllerError(res, error);
    }
};



export const getAssetDetails = async (req, res) => {

    try {

        const validation = assetIdSchema.safeParse( req.params);

        if (!validation.success) {
            return handleValidationError(
                res,
                validation.error
            );
        }

        const { id } = validation.data;

        const asset = await getAsset(id);

        return res.status(200).json({
            success: true,
            data: asset,
        });

    } catch (error) {
        return handleControllerError(res, error);
    }
};


export const createNewAsset = async (req, res) => {

    try {

        const validation = createAssetSchema.safeParse( req.body );

        if (!validation.success) {
            return handleValidationError(
                res,
                validation.error
            );
        }

        const assetData = validation.data;

        const createdBy = req.user.id;

        const asset = await addAsset(
            assetData,
            createdBy
        );

        return res.status(201).json({
            success: true,
            message: "Asset registered successfully.",
            data: asset,
        });

    } catch (error) {
        return handleControllerError(res, error);
    }
};


export const updateAssetDetails = async (req, res) => {

    try {

        const paramsValidation = assetIdSchema.safeParse( req.params);

        if (!paramsValidation.success) {
            return handleValidationError(
                res,
                paramsValidation.error
            );
        }

        const bodyValidation = updateAssetSchema.safeParse( req.body);

        if (!bodyValidation.success) {
            return handleValidationError(
                res,
                bodyValidation.error
            );
        }

        const { id } = paramsValidation.data;
        const assetData = bodyValidation.data;

        const asset = await editAsset( id, assetData);

        return res.status(200).json({
            success: true,
            message: "Asset details updated successfully.",
            data: asset,
        });

    } catch (error) {
        return handleControllerError(res, error);
    }
};


export const updateAssetLifecycleStatus = async ( req, res) => {

    try {

        const paramsValidation = assetIdSchema.safeParse( req.params);

        if (!paramsValidation.success) {
            return handleValidationError(
                res,
                paramsValidation.error
            );
        }

        const bodyValidation =
            updateAssetStatusSchema.safeParse(req.body);

        if (!bodyValidation.success) {
            return handleValidationError(
                res,
                bodyValidation.error
            );
        }

        const { id } = paramsValidation.data;
        const { status } = bodyValidation.data;
        const asset = await changeAssetStatus( id, status);

        return res.status(200).json({
            success: true,
            message:
                status === "RETIRED"
                    ? "Asset retirement confirmed successfully."
                    : "Asset status confirmed successfully.",
            data: asset,
        });

    } catch (error) {
        return handleControllerError(res, error);
    }
};