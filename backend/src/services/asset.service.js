import {
    findAllAssets,
    findAssetById,
    findAssetByCode,
    findAssetBySerialNumber,
    createAsset,
    updateAsset,
    updateAssetStatus,
} from "../models/assetModel.js";

import {findCategoryById} from "../models/assetCategoryModel.js";


const createServiceError = (message, statusCode) => {
    const error = new Error(message);

    error.statusCode = statusCode;

    return error;
};


const ensureAssetExists = async (assetId) => {
    const asset = await findAssetById(assetId);

    if (!asset) {
        throw createServiceError(
            "Asset not found.",
            404
        );
    }

    return asset;
};

const ensureValidCategory = async (
    categoryId,
    existingCategoryId = null
) => {

    const category = await findCategoryById(categoryId);

    if (!category) {
        throw createServiceError(
            "Asset category not found.",
            404
        );
    }

    if (
        !category.is_active &&
        category.id !== existingCategoryId
    ) {
        throw createServiceError(
            "Inactive categories cannot be selected for asset registration or reassignment.",
            400
        );
    }

    return category;
};


const ensureUniqueAssetCode = async ( assetCode, excludedAssetId = null ) => {

    const existingAsset = await findAssetByCode( assetCode);

    if (
        existingAsset &&
        existingAsset.id !== excludedAssetId
    ) {
        throw createServiceError(
            "An asset with this asset code already exists.",
            409
        );
    }
};


const ensureUniqueSerialNumber = async ( serialNumber, excludedAssetId = null) => {
    const existingAsset = await findAssetBySerialNumber(
        serialNumber
    );

    if (
        existingAsset &&
        existingAsset.id !== excludedAssetId
    ) {
        throw createServiceError(
            "An asset with this serial number already exists.",
            409
        );
    }
};


export const getAssets = async () => {

    return await findAllAssets();
};

export const getAsset = async (assetId) => {

    return await ensureAssetExists(assetId);
};


export const addAsset = async (
    assetData,
    createdBy
) => {

    await ensureValidCategory(
        assetData.category_id
    );

    await ensureUniqueAssetCode(
        assetData.asset_code
    );

    await ensureUniqueSerialNumber(
        assetData.serial_number
    );

    const asset = await createAsset({
        ...assetData,
        created_by: createdBy,
    });

    return asset;
};

export const editAsset = async (
    assetId,
    assetData
) => {

    const existingAsset = await ensureAssetExists(
        assetId
    );

    if (existingAsset.status === "RETIRED") {
        throw createServiceError(
            "Retired assets cannot be edited.",
            409
        );
    }

    await ensureValidCategory(
        assetData.category_id,
        existingAsset.category_id
    );

    await ensureUniqueAssetCode(
        assetData.asset_code,
        existingAsset.id
    );

    await ensureUniqueSerialNumber(
        assetData.serial_number,
        existingAsset.id
    );

    const updatedAsset = await updateAsset(
        existingAsset.id,
        assetData
    );

    if (!updatedAsset) {

        const currentAsset = await ensureAssetExists(
            assetId
        );
    
        if (currentAsset.status === "RETIRED") {
            throw createServiceError(
                "Retired assets cannot be edited.",
                409
            );
        }
    
        throw createServiceError(
            "Unable to update asset. Please refresh and try again.",
            409
        );
    }

    return updatedAsset;
};


export const changeAssetStatus = async (
    assetId,
    newStatus
) => {

    const asset = await ensureAssetExists(assetId);


    if (asset.status === newStatus) {
        return asset;
    }


    if (newStatus !== "RETIRED") {
        throw createServiceError(
            "This status transition must be performed through the corresponding asset workflow.",
            400
        );
    }


    if (asset.status !== "AVAILABLE") {
        throw createServiceError(
            "Only available assets can be retired.",
            409
        );
    }

    const updatedAsset = await updateAssetStatus(
        asset.id,
        newStatus,
        asset.status
    );

    if (!updatedAsset) {
        throw createServiceError(
            "Asset status has changed. Please refresh and try again.",
            409
        );
    }

    return updatedAsset;
};