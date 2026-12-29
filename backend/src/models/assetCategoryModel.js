
import { pool } from "../config/db.js";

export const findAllCategories = async () => {
    const result = await pool.query(
        `SELECT 
            id,
            name,
            description,
            is_active,
            created_at,
            updated_at
        
        FROM asset_categories
        ORDER BY created_at DESC    `
    );

    return result.rows;
}

export const findCategoryById = async (categoryId) => {
    const result = await pool.query(
        `
        SELECT
            id,
            name,
            description,
            is_active,
            created_at,
            updated_at
        FROM asset_categories
        WHERE id = $1`,
        [categoryId]
    );

    return result.rows[0] || null;
}


export const findCategoryByName = async (name) => {
    const result = await pool.query(
        `
        SELECT
            id, 
            name,
            description,
            is_active,
            created_at,
            updated_at
        FROM asset_categories
        WHERE LOWER(BTRIM(name)) = LOWER(BTRIM($1))`,
        [name]
    );

    return result.rows[0] || null;
}

export const createCategory = async (name, description) => {
    const result = await pool.query(
        `
        INSERT INTO asset_categories (
        name, description
        )
        VALUES ($1, $2)
        RETURNING
            id,
            name,
            description,
            is_active,
            created_at,
            updated_at`,
            [name, description]
    );
    return result.rows[0];
}


export const updateCategory = async (categoryId, name, description) => {
    const result = await pool.query(
        `UPDATE asset_categories
        
        SET
            name = $1,
            description = $2,
            updated_at = NOW()
        where id = $3
        RETURNING
            id,
            name,
            description,
            is_active,
            created_at,
            updated_at`,
            [name, description, categoryId]
    );

    return result.rows[0] || null;
}

export const findActiveCategories = async () => {

    const result = await pool.query(
        `
        SELECT
            id,
            name
        FROM asset_categories

        WHERE is_active = TRUE

        ORDER BY name ASC
        `
    );

    return result.rows;
};

export const updateCategoryStatus = async (categoryId, isActive) => {
    const result = await pool.query(
        `UPDATE asset_categories
            SET 
                is_active = $1,
                updated_at = NOW()
            WHERE id = $2
            
            RETURNING
                id,
                name,
                description,
                is_active,
                created_at,
                updated_at
        `,
        [isActive, categoryId]
    );

    return result.rows[0] || null;
}


