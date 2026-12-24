import bcrypt from "bcrypt";


import {
    findAllUsers,
    findUserById,
    findUserByEmail,
    findRolesByCodes,
    createUser,
    updateUser,
    updateUserStatus,
    updateUserRoles,
} from "../models/userModel.js";

import { findDepartmentById } from "../models/departmentModel.js";

import {
    createUserSchema,
    updateUserSchema,
    updateUserStatusSchema,
    updateUserRolesSchema
} from "../validators/user.validator.js";



const validateDepartment = async (departmentId) => {
    if(!departmentId) {
        return ;
    }

    const department = await findDepartmentById(departmentId);

    if(!department){
        throw new Error("Department not found");
    }

    if(!department.is_active){
        throw new Error("cannot assign an inactive department");
    }
};


const validateRoles = async (roleCodes) => {
    const roles = await findRolesByCodes(roleCodes);

    if(roles.length !== roleCodes.length){
        throw new Error("One or more selected roles are invalid");
    }

    return roles;
};


export const getUsers = async () => {
    return await findAllUsers();
};



export const getUser = async (userId) => {
    const user = await findUserById(userId);

    if(!user) {
        throw new Error("Employee not found");
    }

    return user;
};


export const addUser = async (data, adminId) => {
    const validation = createUserSchema.safeParse(data);

    if(!validation.success) {
        const error = new Error("Invalid employee data");
        error.statusCode = 400;
        error.details = validation.error.flatten().fieldErrors;
        throw error;
    }

    const {employee_code, full_name, email, password, department_id, roles } = validation.data;

    const normalizedEmail = email.toLowerCase();

    const existingUser = await findUserByEmail(normalizedEmail);

    if (existingUser) {
        const error = new Error(
            "An employee with this email already exists"
        );
        error.statusCode = 409;
        throw error;
    }

    await validateDepartment(department_id);

    const roleRecords = await validateRoles(roles);

    const passwordHash = await bcrypt.hash(password, 12);

    const userId = await createUser({
        employeeCode: employee_code || null,
        fullName: full_name,
        email: normalizedEmail,
        passwordHash,
        departmentId: department_id || null,
        roleIds: roleRecords.map(role => role.id),
        assignedBy: adminId
    });

    return await findUserById(userId);
}



export const editUser = async (userId, data) => {
    const validation = updateUserSchema.safeParse(data);
    
    if(!validation.success){
        const error = new Error("Invalid employee data");
        error.statusCode = 400;
        error.details = validation.error.flatten().fieldErrors;
        throw error;
    }

    const {employee_code, full_name, email, department_id} = validation.data;

    const existingUser = await findUserById(userId);

    if(!existingUser){
        throw new Error("Employee not found");
    }

    const duplicateEmail =  await findUserByEmail(email, userId);

    if(duplicateEmail) {
        throw new Error("An employee with this email already exists");
    }

    await validateDepartment(department_id);

    await updateUser(userId, {
        employeeCode: employee_code,
        fullName: full_name,
        email: email.toLowerCase(),
        departmentId: department_id
    });
    return await findUserById(userId);
}



export const changeUserStatus = async (userId, data) => {
    const validation = updateUserStatusSchema.safeParse(data);

    if(!validation.success){
        const error = new Error("Invalid account status");
        error.statusCode = 400;
        error.details = validation.error.flatten().fieldErrors;
        throw error;
    }

    const existingUser = await findUserById(userId);

    if(!existingUser){
        throw new Error("Employee not found")
    }

    return await updateUserStatus(userId, validation.data.is_active);
};


export const changeUserRoles = async (userId, data, adminId) => {
    const validation = updateUserRolesSchema.safeParse(data);

    if(!validation.success){
        const error = new Error("Invalid role data");
        error.statusCode = 400;
        error.details = validation.error.flatten().fieldErrors;
        throw error;
    }

    const existingUser = await findUserById(userId);

    if(!existingUser){
        throw new Error("Employee not found");
    }

    const roleRecords = await validateRoles(validation.data.roles);

    await updateUserRoles(
        userId,
        roleRecords.map(role => role.id),
        adminId
    );

    return await findUserById(userId);
};