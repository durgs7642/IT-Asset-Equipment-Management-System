import { pool } from "../config/db.js";


const ASSET_SELECT_FIELDS = `
    a.id,
    a.asset_code,
    a.serial_number,
    a.category_id,
    ac.name AS category_name,
    ac.is_active AS category_is_active,
    a.name,
    a.brand,
    a.model,
    a.description,
    a.purchase_date::text AS purchase_date,
    a.warranty_expiry_date::text AS warranty_expiry_date,
    a.condition,
    a.status,
    a.created_by,
    u.full_name AS created_by_name,
    a.created_at,
    a.updated_at
`;


const ASSET_RETURNING_FIELDS = `
    id,
    asset_code,
    serial_number,
    category_id,
    name,
    brand,
    model,
    description,
    purchase_date::text AS purchase_date,
    warranty_expiry_date::text AS warranty_expiry_date,
    condition,
    status,
    created_by,
    created_at,
    updated_at
`;


export const findAllAssets = async () => {

    const result = await pool.query(
        `
        SELECT
            ${ASSET_SELECT_FIELDS}
        FROM assets a

        INNER JOIN asset_categories ac
            ON ac.id = a.category_id

        LEFT JOIN users u
            ON u.id = a.created_by

        ORDER BY a.created_at DESC, a.id DESC
        `
    );

    return result.rows;
};


export const findAssetById = async (assetId) => {

    const result = await pool.query(
        `
        SELECT
            ${ASSET_SELECT_FIELDS}
        FROM assets a

        INNER JOIN asset_categories ac
            ON ac.id = a.category_id

        LEFT JOIN users u
            ON u.id = a.created_by

        WHERE a.id = $1
        `,
        [assetId]
    );

    return result.rows[0] || null;
};


export const findAssetByCode = async (assetCode) => {

    const result = await pool.query(
        `
        SELECT
            id,
            asset_code
        FROM assets

        WHERE LOWER(BTRIM(asset_code)) =
              LOWER(BTRIM($1))
        `,
        [assetCode]
    );

    return result.rows[0] || null;
};

export const findAssetBySerialNumber = async (
    serialNumber
) => {

    const result = await pool.query(
        `
        SELECT
            id,
            serial_number
        FROM assets

        WHERE LOWER(BTRIM(serial_number)) =
              LOWER(BTRIM($1))
        `,
        [serialNumber]
    );

    return result.rows[0] || null;
};


export const createAsset = async (assetData) => {

    const {
        asset_code,
        serial_number,
        category_id,
        name,
        brand,
        model,
        description,
        purchase_date,
        warranty_expiry_date,
        condition,
        created_by,
    } = assetData;

    const result = await pool.query(
        `
        INSERT INTO assets (
            asset_code,
            serial_number,
            category_id,
            name,
            brand,
            model,
            description,
            purchase_date,
            warranty_expiry_date,
            condition,
            created_by
        )
        VALUES (
            $1, $2, $3, $4, $5,
            $6, $7, $8, $9, $10, $11
        )

        RETURNING
            ${ASSET_RETURNING_FIELDS}
        `,
        [
            asset_code,
            serial_number,
            category_id,
            name,
            brand,
            model,
            description,
            purchase_date,
            warranty_expiry_date,
            condition,
            created_by,
        ]
    );

    return result.rows[0];
};


export const updateAsset = async (
    assetId,
    assetData
) => {

    const {
        asset_code,
        serial_number,
        category_id,
        name,
        brand,
        model,
        description,
        purchase_date,
        warranty_expiry_date,
        condition,
    } = assetData;

    const result = await pool.query(
        `
        UPDATE assets

        SET
            asset_code = $1,
            serial_number = $2,
            category_id = $3,
            name = $4,
            brand = $5,
            model = $6,
            description = $7,
            purchase_date = $8,
            warranty_expiry_date = $9,
            condition = $10,
            updated_at = NOW()

        WHERE id = $11
            AND status <> 'RETIRED'

        RETURNING
            ${ASSET_RETURNING_FIELDS}
        `,
        [
            asset_code,
            serial_number,
            category_id,
            name,
            brand,
            model,
            description,
            purchase_date,
            warranty_expiry_date,
            condition,
            assetId,
        ]
    );

    return result.rows[0] || null;
};


export const updateAssetStatus = async (
    assetId,
    status,
    expectedStatus
) => {

    const result = await pool.query(
        `
        UPDATE assets

        SET
            status = $1,
            updated_at = NOW()

        WHERE id = $2
            AND status = $3

        RETURNING
            ${ASSET_RETURNING_FIELDS}
        `,
        [
            status,
            assetId,
            expectedStatus,
        ]
    );

    return result.rows[0] || null;
};