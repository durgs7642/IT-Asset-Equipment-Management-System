import { api } from "@/services/apiClient";

export const getEquipmentRequests = async () => {
    const response = await api.get("/equipment-requests");
    return response.data;
};


export const getMyEquipmentRequests = async () => {
    const response = await api.get("/equipment-requests/my");
    return response.data;
};


export const getEquipmentRequest = async (requestId) => {
    const response = await api.get(
        `/equipment-requests/${requestId}`
    );

    return response.data;
};


export const createEquipmentRequest = async (requestData) => {
    const response = await api.post(
        "/equipment-requests",
        requestData
    );

    return response.data;
};


export const approveEquipmentRequest = async ( requestId, reviewData = {}) => {
    const response = await api.patch(
        `/equipment-requests/${requestId}/approve`,
        reviewData
    );

    return response.data;
};


export const rejectEquipmentRequest = async ( requestId, reviewData) => {
    const response = await api.patch(
        `/equipment-requests/${requestId}/reject`,
        reviewData
    );

    return response.data;
};


export const cancelEquipmentRequest = async (requestId) => {
    const response = await api.patch(
        `/equipment-requests/${requestId}/cancel`,
        {}
    );

    return response.data;
};