import { api } from "@/services/apiClient";

export const getAssets = async () => {

    const response = await api.get("/assets");
    return response.data;
};


export const getAssetById = async (assetId) => {

    const response = await api.get(
        `/assets/${assetId}`
    );

    return response.data;
};


export const createAsset = async (assetData) => {

    const response = await api.post(
        "/assets",
        assetData
    );

    return response.data;
};

export const updateAsset = async (assetId, assetData) => {

    const response = await api.put(
        `/assets/${assetId}`,
        assetData
    );

    return response.data;
};


export const updateAssetStatus = async (assetId, status) => {

    const response = await api.patch(
        `/assets/${assetId}/status`,
        {
            status,
        }
    );

    return response.data;
};