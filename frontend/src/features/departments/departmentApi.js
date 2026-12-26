
import { api } from "@/services/apiClient.js";


const DEPARTMENT_ENDPOINT = "/admin/departments";

export const getDepartments = async () => {
    const response  = await api.get(DEPARTMENT_ENDPOINT);

    return response.data.data;
}

export const getDepartmentById = async (departmentId) => {
    const response = await api.get(
        `${DEPARTMENT_ENDPOINT}/${departmentId}`
    );

    return response.data.data;
}

export const createDepartment = async (payload) => {
    const response = await api.post(
        DEPARTMENT_ENDPOINT,
        payload
    );
    return response.data;
}

export const updateDepartment = async (departmentId, payload) => {
    const response = await api.put(
        `${DEPARTMENT_ENDPOINT}/${departmentId}`,
        payload
    );
    return response.data;

}

export const updateDepartmentStatus = async (departmentId, isActive) => {
    const response  = await api.patch(
        `${DEPARTMENT_ENDPOINT}/${departmentId}/status`,
        {
            is_active: isActive,
        }
    );

    return response.data;
}