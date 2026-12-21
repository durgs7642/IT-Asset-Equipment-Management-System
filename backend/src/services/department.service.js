import {
    findAllDepartments,
    findDepartmentById,
    createDepartment,
    updateDepartment,
    updateDepartmentStatus
} from '../models/departmentModel.js';

export const getDepartments = async () => {
    return await findAllDepartments();
};

export const getDepartment = async (departmentId) => {
    const department = await findDepartmentById(departmentId);

    if(!department){
        throw new Error("Department not found");
    }

    return department;
}


export const addDepartment = async (data) => {
    const name = data.name?.trim();
    const description = data.description?.trim() || null ;

    if(!name){
        throw new Error("Department name is required");
    }

    if(name.length > 120 ){
        throw new Error("Department name cannot exceed 120 characters");
    }

    return await createDepartment(name, description);
};

export const editDepartment = async (departmentId, data) => {
    const name = data.name?.trim();
    const description = data.description?.trim() || null;

    if (!name) {
        throw new Error("Department name is required");
    }

    if (name.length > 120) {
        throw new Error("Department name cannot exceed 120 characters");
    }   

    const existingDepartment = await findDepartmentById(departmentId);

    if(!existingDepartment){
        throw new Error("Department not found");
    }

    return await updateDepartment(departmentId, name, description);
};


export const changeDepartmentstatus = async (departmentId, isActive) => {
    if(typeof isActive !== "boolean"){
        throw new Error("Valid department status is required");
    }

    const existingDepartment = await findDepartmentById(departmentId);

    if(!existingDepartment){
        throw new Error("Department not found");
    }

    return await updateDepartmentStatus(departmentId, isActive);
};
