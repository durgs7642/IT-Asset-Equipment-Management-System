import { randomUUID } from "node:crypto";

import {
    findAllEquipmentRequests,
    findEquipmentRequestsByUserId,
    findEquipmentRequestById,
    createEquipmentRequest,
    approveEquipmentRequest,
    rejectEquipmentRequest,
    cancelEquipmentRequest,
} from "../models/equipmentRequestModel.js";

import { findCategoryById} from "../models/assetCategoryModel.js";


const REQUEST_VIEW_ALL_ROLES = [
    "ADMIN",
    "IT_MANAGER",
    "IT_SUPPORT",
];

const REQUEST_REVIEW_ROLES = [
    "ADMIN",
    "IT_MANAGER",
];

const createServiceError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};


const hasAllowedRole = (user, allowedRoles) => {

    return (user?.roles ?? []).some(
        (role) => allowedRoles.includes(role)
    );
};


const canViewAllRequests = (user) => {

    return hasAllowedRole(
        user,
        REQUEST_VIEW_ALL_ROLES
    );
};


const canReviewRequests = (user) => {

    return hasAllowedRole(
        user,
        REQUEST_REVIEW_ROLES
    );
};


const generateRequestCode = () => {
    return `REQ-${randomUUID().toUpperCase()}`;
};


const getExistingRequest = async (requestId) => {

    const request = await findEquipmentRequestById(
        requestId
    );

    if (!request) {

        throw createServiceError(
            "Equipment request not found.",
            404
        );
    }

    return request;
};


const ensurePendingRequest = (request) => {

    if (request.status !== "PENDING") {

        throw createServiceError(
            "Only pending equipment requests can be modified.",
            409
        );
    }
};


const ensureReviewPermission = (user) => {

    if (!canReviewRequests(user)) {

        throw createServiceError(
            "You do not have permission to review equipment requests.",
            403
        );
    }
};


const ensureNotSelfReview = (request, user) => {

    if (request.requested_by === user.id) {

        throw createServiceError(
            "You cannot review your own equipment request.",
            403
        );
    }
};


const ensureUpdateSucceeded = (result) => {

    if (!result) {

        throw createServiceError(
            "The request has already been updated. Please refresh and try again.",
            409
        );
    }
};



export const getEquipmentRequests = async (user) => {

    if (!canViewAllRequests(user)) {
        throw createServiceError(
            "You do not have permission to view all equipment requests.",
            403
        );
    }

    return findAllEquipmentRequests();
};


export const getMyEquipmentRequests = async (user) => {
    return findEquipmentRequestsByUserId(user.id);
};


export const getEquipmentRequest = async (requestId, user) => {
    const request = await getExistingRequest( requestId );
    const isOwner = request.requested_by === user.id;

    if (!isOwner && !canViewAllRequests(user)) {
        throw createServiceError(
            "Equipment request not found.",
            404
        );
    }

    return request;
};


export const addEquipmentRequest = async ( requestData, user ) => {

    const {
        category_id,
        replacement_asset_id,
        request_type,
        title,
        description,
        quantity,
    } = requestData;


    if (request_type === "REPLACEMENT") {

        throw createServiceError(
            "Replacement requests are not available until asset allocation is enabled.",
            409
        );
    }


    const category = await findCategoryById( category_id);

    if (!category) {
        throw createServiceError(
            "Asset category not found.",
            404
        );
    }

    if (!category.is_active) {

        throw createServiceError(
            "Equipment requests cannot be submitted for inactive asset categories.",
            409
        );
    }


    const requestId = await createEquipmentRequest({

        requestCode: generateRequestCode(),
        requestedBy: user.id,
        categoryId: category_id,
        replacementAssetId: replacement_asset_id ?? null,
        requestType: request_type,
        title,
        description,
        quantity,
    });


    return getExistingRequest(requestId);
};


export const approveRequest = async ( requestId, reviewData, user) => {

    ensureReviewPermission(user);
    const request = await getExistingRequest( requestId);
    ensureNotSelfReview(request, user);
    ensurePendingRequest(request);

    const result = await approveEquipmentRequest( requestId, user.id, reviewData.review_notes || null );
    ensureUpdateSucceeded(result);

    return getExistingRequest(requestId);
};

export const rejectRequest = async ( requestId, reviewData, user) => {

    ensureReviewPermission(user);
    const request = await getExistingRequest( requestId);
    ensureNotSelfReview(request, user);
    ensurePendingRequest(request);

    const result = await rejectEquipmentRequest(
        requestId,
        user.id,
        reviewData.review_notes
    );

    ensureUpdateSucceeded(result);
    return getExistingRequest(requestId);
};


export const cancelRequest = async ( requestId, user) => {
    const request = await getExistingRequest( requestId );
    if (request.requested_by !== user.id) {
        throw createServiceError(
            "Equipment request not found.",
            404
        );
    }

    ensurePendingRequest(request);

    const result = await cancelEquipmentRequest(
        requestId,
        user.id
    );


    ensureUpdateSucceeded(result);
    return getExistingRequest(requestId);
};