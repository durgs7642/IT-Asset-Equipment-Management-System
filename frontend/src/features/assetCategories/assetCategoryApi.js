import { api } from "@/services/apiClient";

export const getCategories = async () => {
    const response = await api.get("/categories");
    return response.data;
}

export const getCategoryById = async (categoryId) => {
    const response = await api.get(
        `/categories/${categoryId}`
    );

    return response.data;
}

export const createCategory = async (payload) => {
    const response = await api.post(
        "/categories",
        payload
    );

    return response.data;
}

export const updateCategory = async (categoryId, payload) => {
    const response = await api.put(
        `/categories/${categoryId}`,
        payload
    );

    return response.data;
};


export const updateCategoryStatus = async ( categoryId, payload) => {
    const response = await api.patch(
        `/categories/${categoryId}/status`,
        payload
    );

    return response.data;
}

export const getActiveCategories = async () => {

    const response = await api.get(
        "/categories/active"
    );

    return response.data;
};