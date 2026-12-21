import { decodeAsync } from "zod";
import { pool } from "../config/db.js";

export const findAllDepartments = async () => {
    const result = await pool.query(
        `
        SELECT d.id,
            d.name,
            d.description,
            d.is_active,
            d.created_at,
            d.updated_at,
            COUNT(u.id)::INTEGER AS total_users
        
        FROM departments d
        
        LEFT JOIN users u
            ON u.department_id = d.id
        
        GROUP BY d.id
        ORDER BY d.created_at DESC`
    );
    return result.rows;
};

export const findDepartmentById = async (departmentId) => {
    const result = await pool.query(
        `
        SELECT 
            d.id,
            d.name,
            d.description,
            d.is_active,
            d.created_at,
            d.updated_at,
            COUNT(u.id)::INTEGER AS total_users
        
        FROM departments d
        LEFT JOIN users u
            ON u.department_id = d.id
        
        WHERE d.id = $1
        
        GROUP BY d.id`,
        [departmentId]
    );
    return result.rows[0] || null;
};

export const createDepartment = async (name, description) => {
    const result = await pool.query(
        `
        INSERT INTO departments (name, description)
        VALUES($1, $2)
        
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
};

export const updateDepartment = async(departmentId, name, description) => {
    const result = await pool.query(
        `
        UPDATE departments
        
        SET 
            name = $1,
            description = $2,
            updated_at = NOW()
        
        WHERE id = $3
        
        RETURNING 
            id, 
            name,
            description,
            is_active,
            created_at,
            updated_at`,
        [name, description, departmentId]
    );
    return result.rows[0] || null;
};


export const updateDepartmentStatus = async (departmentId, isActive) => {
    const result = await pool.query(`
        UPDATE departments
        SET 
            is_active = $1, 
            updated_at = NOW()
        
        WHERE id = $2
        
        RETURNING
            id, 
            name,
            description,
            is_active,
            updated_at`,
        [isActive, departmentId]
    );
    return result.rows[0] || null;
};