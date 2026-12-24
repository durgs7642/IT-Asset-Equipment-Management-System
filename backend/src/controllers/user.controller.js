import { success } from "zod";
import {
    getUsers,
    getUser,
    addUser,
    editUser,
    changeUserStatus,
    changeUserRoles,
} from "../services/user.service.js";
import { ca, tr } from "zod/v4/locales";


const handleUserError = (res, error, defaultMessage) => {

    console.error(defaultMessage, error);

    if(error.code === "23505"){
        return res.status(409).json({
            success: false,
            message: "An employee with this email or employee code already exists",
        });
    }

    if (error.statusCode === 409) {
        return res.status(409).json({
            success: false,
            message: error.message,
        });
    }

    if(error.message === "Department not found"){
        return res.status(404).json({
            success: false,
            message: error.message,
        });
    }

    if(
        error.statusCode === 400 || 
        error.message === "Invalide employee data" ||
        error.message === "Invalid account status" ||
        error.message === "Invalid role data" ||
        error.message === "An employee with this email already exists" || 
        error.message === "Cannot assign an inactive department" || 
        error.message === "One or more selected role invalid"
    ) {
        return res.status(400).json({
            success: false,
            message: error.message,
            ...(error.details && { errors: error.details}),
        });
    }

    return res.status(500).json({
        success: false,
        message: defaultMessage,
    });
};


export const getAllUsers = async (req, res) => {
    try {
        const users = await getUsers();
        return res.status(200).json({
            success: true,
            data: users,
        });
    } catch(error) {
        return handleUserError(
            res, 
            error,
            "Failed to fetch employees"
        );
    }
};


export const getUserDetails = async (req, res) => {
    try{
        const user = await getUser(req.params.id);
        return res.status(200).json({
            success: true,
            data: user,
        });

    }catch(error){

        return handleUserError(
            res,
            error,
            "Failed to fetch employee details"
        );
    }
}


export const createNewUser = async (req, res) => {
    try{ 
        const user = await addUser(
            req.body,
            req.user.id
        );

        return res.status(201).json({
            success: true,
            message: "Employee created succefully",
            data: user,
        });
    } catch(error){
        return handleUserError(
            res, 
            error, 
            "Failed to create employee"
        );
    }
}


export const updateUserDetails = async (req, res) => {
    try{
        const user = await editUser( req.params.id, req.body);

        return res.status(200).json({
            success: true, 
            message: "Employee information updated successfully",
            data: user,
        });
    } catch(error){
        return handleUserError(
            res,
            error,
            "Failed to update employee"
        );
    }
};


export const updateUserAccountStatus = async (req, res) => {
    try{
        const user = await changeUserStatus(
            req.params.id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Employee account status updated successfully",
            data: user,
        });
    }catch(error){
        return handleUserError(
            res, 
            error, 
            "Failed to update employee account status"
        );
    }
};


export const updateUserRoleAssignments = async (req, res) => {
    try{
        const user = await changeUserRoles(
            req. params.id, 
            req.body,
            req.user.id
        );

        return res.status(200).json({
            success: true,
            message: "Employee roles updated successfully",
            data: user,
        });
    } catch(error) {
        return handleUserError(
            res, 
            error,
            "Failed to update employee roles"
        );
    }
};