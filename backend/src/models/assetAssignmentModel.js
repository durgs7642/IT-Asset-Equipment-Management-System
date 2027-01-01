import { pool } from "../config/db.js";

const ASSET_ASSIGNMENT_SELECT = `
    SELECT
        aa.*,
        a.asset_code,
        a.name AS asset_name,
        a.serial_number,
        a.brand,
        a.model,
        a.condition AS asset_condition,
        a.status AS asset_status,
        a.warranty_expiry_date,

        ac.id AS category_id,
        ac.name AS category_name,
        employee.full_name AS employee_name,
        employee.employee_code,
        employee.email AS employee_email,
        d.name AS department_name,
        allocator.full_name AS assigned_by_name,
        handover_user.full_name AS handed_over_by_name,
        cancellation_user.full_name AS cancelled_by_name,
        return_user.full_name AS returned_by_name,
        er.request_code,
        er.title AS request_title,
        er.request_type,
        er.quantity AS request_quantity,
        er.status AS request_status

    FROM asset_assignments aa

    INNER JOIN assets a
        ON a.id = aa.asset_id

    INNER JOIN asset_categories ac
        ON ac.id = a.category_id

    INNER JOIN users employee
        ON employee.id = aa.assigned_to

    LEFT JOIN departments d
        ON d.id = employee.department_id

    INNER JOIN users allocator
        ON allocator.id = aa.assigned_by

    LEFT JOIN users handover_user
        ON handover_user.id = aa.handed_over_by

    LEFT JOIN users cancellation_user
        ON cancellation_user.id = aa.cancelled_by

    LEFT JOIN users return_user
        ON return_user.id = aa.returned_by

    LEFT JOIN equipment_requests er
        ON er.id = aa.equipment_request_id
`;


export const findAllAssignments = async ( db = pool) => {
    const result = await db.query(`
        ${ASSET_ASSIGNMENT_SELECT}
        ORDER BY aa.assigned_at DESC, aa.id DESC
    `);
    return result.rows;
};


export const findAssignmentsByUserId = async ( userId, db = pool) => {

    const result = await db.query(
        `
            ${ASSET_ASSIGNMENT_SELECT}
            WHERE aa.assigned_to = $1
            ORDER BY aa.assigned_at DESC, aa.id DESC
        `,
        [userId]
    );

    return result.rows;
};


export const findAssignmentById = async ( assignmentId, db = pool) => {

    const result = await db.query(
        `
            ${ASSET_ASSIGNMENT_SELECT}

            WHERE aa.id = $1
        `,
        [assignmentId]
    );

    return result.rows[0] || null;
};


export const findAssignmentForUpdate = async ( assignmentId, client) => {

    const result = await client.query(
        `
            SELECT *
            FROM asset_assignments
            WHERE id = $1
            FOR UPDATE
        `,
        [assignmentId]
    );

    return result.rows[0] || null;
};


export const findOpenAssignmentByAssetId = async ( assetId, db = pool) => {

    const result = await db.query(
        `
            SELECT *
            FROM asset_assignments
            WHERE asset_id = $1
            AND status IN (
                'PENDING_HANDOVER',
                'ACTIVE'
            )
        `,
        [assetId]
    );

    return result.rows[0] || null;
};


export const findAssignmentsByAssetId = async ( assetId, db = pool) => {

    const result = await db.query(
        `
            ${ASSET_ASSIGNMENT_SELECT}
            WHERE aa.asset_id = $1
            ORDER BY aa.assigned_at DESC, aa.id DESC
        `,
        [assetId]
    );

    return result.rows;
};


export const findAssignmentsByRequestId = async (
    requestId,
    db = pool
) => {

    const result = await db.query(
        `
            ${ASSET_ASSIGNMENT_SELECT}
            WHERE aa.equipment_request_id = $1
            ORDER BY aa.assigned_at DESC, aa.id DESC
        `,
        [requestId]
    );

    return result.rows;
};


export const countAllocatedRequestAssets = async (
    requestId,
    db = pool
) => {

    const result = await db.query(
        `
            SELECT COUNT(*)::INTEGER AS total
            FROM asset_assignments
            WHERE equipment_request_id = $1
            AND status IN (
                'PENDING_HANDOVER',
                'ACTIVE',
                'RETURNED'
            )
        `,
        [requestId]
    );

    return result.rows[0].total;
};



export const countHandedOverRequestAssets = async (
    requestId,
    db = pool
) => {

    const result = await db.query(
        `
            SELECT COUNT(*)::INTEGER AS total
            FROM asset_assignments
            WHERE equipment_request_id = $1
            AND status IN (
                'ACTIVE',
                'RETURNED'
            )

            AND handed_over_at IS NOT NULL
        `,
        [requestId]
    );

    return result.rows[0].total;
};



export const insertAssignment = async (
    assignmentData,
    client
) => {

    const {
        assignment_code,
        asset_id,
        assigned_to,
        assigned_by,
        equipment_request_id,
        allocation_notes,
    } = assignmentData;


    const result = await client.query(
        `
            INSERT INTO asset_assignments (

                assignment_code,
                asset_id,
                assigned_to,
                assigned_by,
                equipment_request_id,
                allocation_notes

            )

            VALUES (
                $1,
                $2,
                $3,
                $4,
                $5,
                $6
            )

            RETURNING *
        `,
        [
            assignment_code,
            asset_id,
            assigned_to,
            assigned_by,
            equipment_request_id ?? null,
            allocation_notes ?? null,
        ]
    );

    return result.rows[0];
};


export const completeAssignmentHandover = async (
    assignmentId,
    handoverData,
    client
) => {

    const {
        handed_over_by,
        handover_notes,
    } = handoverData;


    const result = await client.query(
        `
            UPDATE asset_assignments

            SET
                status = 'ACTIVE',

                handed_over_by = $2,

                handed_over_at = NOW(),

                handover_notes = $3,

                updated_at = NOW()

            WHERE id = $1

            AND status = 'PENDING_HANDOVER'

            RETURNING *
        `,
        [
            assignmentId,
            handed_over_by,
            handover_notes ?? null,
        ]
    );

    return result.rows[0] || null;
};


export const cancelAssignment = async (
    assignmentId,
    cancellationData,
    client
) => {

    const {
        cancelled_by,
        cancellation_reason,
    } = cancellationData;


    const result = await client.query(
        `
            UPDATE asset_assignments
            SET
                status = 'CANCELLED',
                cancelled_by = $2,
                cancelled_at = NOW(),
                cancellation_reason = $3,
                updated_at = NOW()

            WHERE id = $1
            AND status = 'PENDING_HANDOVER'
            RETURNING *
        `,
        [
            assignmentId,
            cancelled_by,
            cancellation_reason,
        ]
    );

    return result.rows[0] || null;
};
