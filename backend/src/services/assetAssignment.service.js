import { randomUUID } from "node:crypto";

import { pool } from "../config/db.js";

import {
    findAllAssignments,
    findAssignmentsByUserId,
    findAssignmentById,
    findAssignmentForUpdate,
    findOpenAssignmentByAssetId,
    countAllocatedRequestAssets,
    countHandedOverRequestAssets,
    insertAssignment,
    completeAssignmentHandover,
    cancelAssignment,
} from "../models/assetAssignmentModel.js";

import {
    findAssetForUpdate,
    updateAssetStatus,
} from "../models/assetModel.js";

import {
    findEquipmentRequestForUpdate,
    fulfillEquipmentRequest,
} from "../models/equipmentRequestModel.js";

import {
    findUserForAssignment,
    findActiveEmployees,
} from "../models/userModel.js";

const ASSIGNMENT_VIEW_ALL_ROLES = [
    "ADMIN",
    "IT_MANAGER",
    "IT_SUPPORT",
];

const ASSIGNMENT_MANAGE_ROLES = [
    "ADMIN",
    "IT_MANAGER",
];

const ASSIGNMENT_HANDOVER_ROLES = [
    "ADMIN",
    "IT_MANAGER",
    "IT_SUPPORT",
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


const canViewAllAssignments = (user) => {

    return hasAllowedRole(
        user,
        ASSIGNMENT_VIEW_ALL_ROLES
    );
};


const ensurePermission = (
    user,
    allowedRoles,
    message
) => {

    if (!hasAllowedRole(user, allowedRoles)) {

        throw createServiceError(
            message,
            403
        );
    }
};


const generateAssignmentCode = () => {
    return `ASN-${randomUUID().toUpperCase()}`;
};



const withTransaction = async (operation) => {

    const client = await pool.connect();
    try {

        await client.query("BEGIN");
        const result = await operation(client);
        await client.query("COMMIT");
        return result;

    } catch (error) {

        await client.query("ROLLBACK");
        throw error;

    } finally {
        client.release();
    }
};


const getExistingAssignment = async (
    assignmentId,
    db = pool
) => {

    const assignment = await findAssignmentById(
        assignmentId,
        db
    );

    if (!assignment) {

        throw createServiceError(
            "Asset assignment not found.",
            404
        );
    }

    return assignment;
};


const ensureActiveEmployee = async (
    employeeId,
    client
) => {

    const employee = await findUserForAssignment(
        employeeId,
        client
    );

    if (!employee) {

        throw createServiceError(
            "Employee not found.",
            404
        );
    }

    if (!employee.is_active) {
        throw createServiceError(
            "Assets cannot be allocated to inactive employees.",
            409
        );
    }

    return employee;
};



const getLockedAsset = async (
    assetId,
    client
) => {

    const asset = await findAssetForUpdate(
        assetId,
        client
    );

    if (!asset) {
        throw createServiceError(
            "Asset not found.",
            404
        );
    }
    return asset;
};


const ensureAvailableAsset = async (
    asset,
    client
) => {

    if (asset.status !== "AVAILABLE") {

        throw createServiceError(
            "Only available assets can be allocated.",
            409
        );
    }

    const existingAssignment = await findOpenAssignmentByAssetId(
            asset.id,
            client
        );

    if (existingAssignment) {

        throw createServiceError(
            "This asset already has an open assignment.",
            409
        );
    }
};


const getLockedRequest = async (
    requestId,
    client
) => {

    const request =
        await findEquipmentRequestForUpdate(
            requestId,
            client
        );

    if (!request) {

        throw createServiceError(
            "Equipment request not found.",
            404
        );
    }

    return request;
};


const ensureApprovedRequest = (request) => {

    if (request.status !== "APPROVED") {

        throw createServiceError(
            "Only approved equipment requests can be fulfilled.",
            409
        );
    }
};



const ensureValidRequestAllocation = async (
    request,
    asset,
    employeeId,
    client
) => {

    ensureApprovedRequest(request);

    if (request.requested_by !== employeeId) {

        throw createServiceError(
            "The asset must be allocated to the employee who submitted the request.",
            400
        );
    }

    if (request.category_id !== asset.category_id) {

        throw createServiceError(
            "The asset category does not match the equipment request.",
            400
        );
    }

    if (request.request_type === "REPLACEMENT") {

        throw createServiceError(
            "Replacement allocation is not yet supported.",
            409
        );
    }

    const allocatedQuantity = await countAllocatedRequestAssets(
            request.id,
            client
        );

    if (allocatedQuantity >= request.quantity) {

        throw createServiceError(
            "The requested equipment quantity has already been allocated.",
            409
        );
    }
};



const ensurePendingHandover = (assignment) => {

    if (assignment.status !== "PENDING_HANDOVER") {

        throw createServiceError(
            "Only assignments pending handover can be modified.",
            409
        );
    }
};


const ensureUpdateSucceeded = (
    result,
    message
) => {

    if (!result) {

        throw createServiceError(
            message,
            409
        );
    }
};


const getLockedAssignmentContext = async (
    assignmentId,
    client
) => {

    const existingAssignment =
        await getExistingAssignment(
            assignmentId,
            client
        );


    const request = existingAssignment.equipment_request_id
            ? await getLockedRequest(
                existingAssignment.equipment_request_id,
                client
            )

            : null;


    const asset = await getLockedAsset(
        existingAssignment.asset_id,
        client
    );



    const assignment = await findAssignmentForUpdate(
            assignmentId,
            client
        );

    if (!assignment) {

        throw createServiceError(
            "Asset assignment not found.",
            404
        );
    }

    ensurePendingHandover(assignment);

    if (asset.status !== "ALLOCATED") {

        throw createServiceError(
            "The asset status is inconsistent with its assignment.",
            409
        );
    }

    return {
        assignment,
        asset,
        request,
    };
};

export const getAssetAssignments = async (user) => {

    ensurePermission(
        user,
        ASSIGNMENT_VIEW_ALL_ROLES,
        "You do not have permission to view all asset assignments."
    );

    return findAllAssignments();
};


export const getMyAssetAssignments = async (user) => {
    return findAssignmentsByUserId(user.id);
};



export const getAssetAssignment = async (
    assignmentId,
    user
) => {

    const assignment = await getExistingAssignment(
            assignmentId
        );

    const isOwner = assignment.assigned_to === user.id;

    if (!isOwner && !canViewAllAssignments(user)) {
        throw createServiceError(
            "Asset assignment not found.",
            404
        );
    }

    return assignment;
};


export const allocateAsset = async (
    assignmentData,
    user
) => {

    ensurePermission(
        user,
        ASSIGNMENT_MANAGE_ROLES,
        "You do not have permission to allocate assets."
    );

    const {
        asset_id,
        assigned_to,
        equipment_request_id,
        allocation_notes,
    } = assignmentData;


    return withTransaction(async (client) => {

        const request = equipment_request_id
            ? await getLockedRequest(
                equipment_request_id,
                client
            )

            : null;


        const asset = await getLockedAsset(
            asset_id,
            client
        );


        await ensureActiveEmployee(
            assigned_to,
            client
        );


        await ensureAvailableAsset(
            asset,
            client
        );


        if (request) {

            await ensureValidRequestAllocation(
                request,
                asset,
                assigned_to,
                client
            );
        }


        const assignment = await insertAssignment(
            {
                assignment_code:
                    generateAssignmentCode(),

                asset_id: asset.id,
                assigned_to,
                assigned_by: user.id,
                equipment_request_id: request?.id ?? null,
                allocation_notes: allocation_notes ?? null,
            },
            client
        );

        const updatedAsset = await updateAssetStatus(
            asset.id,
            "ALLOCATED",
            "AVAILABLE",
            client
        );

        ensureUpdateSucceeded(
            updatedAsset,
            "Asset status has changed. Please refresh and try again."
        );


        return getExistingAssignment(
            assignment.id,
            client
        );
    });
};

export const handoverAsset = async (
    assignmentId,
    handoverData,
    user
) => {

    ensurePermission(
        user,
        ASSIGNMENT_HANDOVER_ROLES,
        "You do not have permission to perform asset handover."
    );


    return withTransaction(async (client) => {

        const {
            assignment,
            request,
        } = await getLockedAssignmentContext(
            assignmentId,
            client
        );


        await ensureActiveEmployee(
            assignment.assigned_to,
            client
        );


        if (request) {

            ensureApprovedRequest(request);
        }

        const updatedAssignment =
            await completeAssignmentHandover(
                assignment.id,
                {
                    handed_over_by: user.id,

                    handover_notes:
                        handoverData.handover_notes ?? null,
                },
                client
            );

        ensureUpdateSucceeded(
            updatedAssignment,
            "Assignment has already been modified."
        );


        if (request) {

            const fulfilledQuantity = await countHandedOverRequestAssets(
                    request.id,
                    client
                );

            if (fulfilledQuantity >= request.quantity) {

                const fulfilledRequest = await fulfillEquipmentRequest(
                        request.id,
                        client
                    );

                ensureUpdateSucceeded(
                    fulfilledRequest,
                    "Unable to update equipment request fulfillment."
                );
            }
        }


        return getExistingAssignment(
            assignment.id,
            client
        );
    });
};


export const cancelAssetAllocation = async (
    assignmentId,
    cancellationData,
    user
) => {

    ensurePermission(
        user,
        ASSIGNMENT_MANAGE_ROLES,
        "You do not have permission to cancel asset allocations."
    );


    return withTransaction(async (client) => {

        const {
            assignment,
            asset,
        } = await getLockedAssignmentContext(
            assignmentId,
            client
        );


        const cancelledAssignment =
            await cancelAssignment(
                assignment.id,
                {
                    cancelled_by: user.id,

                    cancellation_reason:
                        cancellationData.cancellation_reason,
                },
                client
            );

        ensureUpdateSucceeded(
            cancelledAssignment,
            "Assignment has already been modified."
        );


        const updatedAsset = await updateAssetStatus(
            asset.id,
            "AVAILABLE",
            "ALLOCATED",
            client
        );

        ensureUpdateSucceeded(
            updatedAsset,
            "Unable to release the allocated asset."
        );


        return getExistingAssignment(
            assignment.id,
            client
        );
    });
};


export const getAssignableEmployees = async (user) => {
    ensurePermission(
        user,
        ASSIGNMENT_MANAGE_ROLES,
        "You do not have permission to view assignable employees."
    );

    return findActiveEmployees();
};