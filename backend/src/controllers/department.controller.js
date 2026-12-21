
import { success } from 'zod';
import {
    getDepartments,
    getDepartment,
    addDepartment,
    editDepartment,
    changeDepartmentstatus,
} from '../services/department.service.js';
import { fa } from 'zod/v4/locales';

export const getAllDepartments = async (req, res) => {
    try{
        const departments = await getDepartments();

        return res.status(200).json({
            success: true,
            data: departments,
        });

    } catch(error){
        console.error("Get departments error: ", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch departments", 
        });
    }
};


export const getDepartmentDetails = async (req, res) => {
    try{
        const department = await getDepartment(req.params.id);

        return res.status(200).json({
            success: true,
            data: department,
        });
    } catch(error){
        return res.status(
            error.message === "Department not found" ? 404 : 500
        ).json({
            success: false,
            message: error.message,
        });
    }
};


export const createNewDepartment = async (req, res) => {
    try{
        const department = await addDepartment(req.body);
        return res.status(201).json({
            success: true,
            message: "Department created successfully",
            data: department,
        });

    }catch(error){
        if(error.code === "23505"){
            return res.status(409).json({
                success: false,
                message: "A department with this name already exists",
            });
        }
        return res.status(400).json({
            success: false, 
            message: error.message,
        });
    }

};


export const updateDepartmentDetails = async (req, res) => {
    try{
        const department = await editDepartment(
            req.params.id, 
            req.body
        );

        return res.status(200).json({
            success:true,
            message: "Department updated successfully",
            data: department,
        });
    }catch(error){
        if(error.code === "23505"){
            return res.status(409).json({
                success: false, 
                message: "A department with this name already exists",
            });
        }

        const statusCode = error.message === "Department not found" ? 404 : 400;

        return res.status(statusCode).json({
            success: false,
            message: error.message,
        });
    }
};



export const updateDepartmentStatus = async (req, res) => {
    try{
        const department = await changeDepartmentstatus(
            req.params.id,
            req.body.is_active
        );

        return res.status(200).json({
            success:true,
            message: "Department status updated successfully",
            data: department,
        });
    }catch(error){
        const statusCode = error.message === "Department not found" ? 404 : 400;

        return res.status(statusCode).json({
            success: false,
            message: error.message,
        });
    }
};

