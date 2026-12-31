import { pool } from "../config/db.js";

const EQUIPMENT_REQUEST_SELECT = 
`
    SELECT
        er.id,
        er.request_code,
        er.requested_by,
        requester.full_name AS requester_name,
        requester.employee_code AS requester_employee_code,
        requester.email AS requester_email,
        requester.department_id,
        d.name AS department_name,
        er.category_id,
        ac.name AS category_name,
        er.replacement_asset_id,
        a.asset_code AS replacement_asset_code,
        a.name AS replacement_asset_name,
        er.request_type,
        er.title,
        er.description,
        er.quantity,
        er.status,
        er.reviewed_by,
        reviewer.full_name AS reviewer_name,
        er.reviewed_at,
        er.review_notes,
        er.created_at,
        er.updated_at

    FROM equipment_requests er

    JOIN users requester
        ON requester.id = er.requested_by

    LEFT JOIN departments d
        ON d.id = requester.department_id

    JOIN asset_categories ac
        ON ac.id = er.category_id

    LEFT JOIN assets a
        ON a.id = er.replacement_asset_id

    LEFT JOIN users reviewer
        ON reviewer.id = er.reviewed_by
`;


export const findAllEquipmentRequests = async () => {

    const result = await pool.query(
        `
        ${EQUIPMENT_REQUEST_SELECT}
        ORDER BY er.created_at DESC, er.id DESC
        `
    );

    return result.rows;
};


export const findEquipmentRequestsByUserId = async (userId) => {

    const result = await pool.query(
        `
        ${EQUIPMENT_REQUEST_SELECT}
        WHERE er.requested_by = $1
        ORDER BY er.created_at DESC, er.id DESC
        `,
        [userId]
    );

    return result.rows;
};


export const findEquipmentRequestById = async (requestId) => {

    const result = await pool.query(
        `
        ${EQUIPMENT_REQUEST_SELECT}
        WHERE er.id = $1
        `,
        [requestId]
    );

    return result.rows[0] || null;
};


export const createEquipmentRequest = async (requestData) => {

    const {
        requestCode,
        requestedBy,
        categoryId,
        replacementAssetId,
        requestType,
        title,
        description,
        quantity,
    } = requestData;

    const result = await pool.query(
        `
        INSERT INTO equipment_requests (
            request_code,
            requested_by,
            category_id,
            replacement_asset_id,
            request_type,
            title,
            description,
            quantity
        )

        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)

        RETURNING id
        `,
        [
            requestCode,
            requestedBy,
            categoryId,
            replacementAssetId ?? null,
            requestType,
            title,
            description,
            quantity,
        ]
    );

    return result.rows[0].id;
};



const reviewEquipmentRequest = async ({
    requestId,
    reviewerId,
    status,
    reviewNotes,
}) => {

    const result = await pool.query(
        `
        UPDATE equipment_requests

        SET
            status = $2,
            reviewed_by = $3,
            reviewed_at = NOW(),
            review_notes = $4,
            updated_at = NOW()

        WHERE id = $1
            AND status = 'PENDING'
            AND requested_by <> $3

        RETURNING id
        `,
        [
            requestId,
            status,
            reviewerId,
            reviewNotes ?? null,
        ]
    );

    return result.rows[0] || null;
};


export const approveEquipmentRequest = async (
    requestId,
    reviewerId,
    reviewNotes = null
) => {

    return reviewEquipmentRequest({
        requestId,
        reviewerId,
        status: "APPROVED",
        reviewNotes,
    });
};



export const rejectEquipmentRequest = async (
    requestId,
    reviewerId,
    reviewNotes
) => {

    return reviewEquipmentRequest({
        requestId,
        reviewerId,
        status: "REJECTED",
        reviewNotes,
    });
};



export const cancelEquipmentRequest = async (
    requestId,
    requesterId
) => {

    const result = await pool.query(
        `
        UPDATE equipment_requests
        SET
            status = 'CANCELLED',
            updated_at = NOW()

        WHERE id = $1
            AND requested_by = $2
            AND status = 'PENDING'

        RETURNING id
        `,
        [
            requestId,
            requesterId,
        ]
    );

    return result.rows[0] || null;
};