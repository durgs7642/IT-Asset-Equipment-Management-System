
import { api } from "@/services/apiClient";

const USER_ENDPOINT = "/users";

export const getUsers = async () => {
    const response = await api.get(USER_ENDPOINT);
    return response.data.data ;
}

export const getUserById = async (userId) => {
    const response = await api.get(
        `${USER_ENDPOINT}/${userId}`
    );

    return response.data.data;
}

export const createUser = async (payload) => {
    const response = await api.post(
        USER_ENDPOINT,
        payload
    );
    return response.data;
}

export const updateUser = async (userId, payload) => {
    const response = await api.put(
        `${USER_ENDPOINT}/${userId}`,
        payload
    );
    return response.data;
}


export const updateUserStatus = async (userId, isActive) => {
    const response = await api.patch(
        `${USER_ENDPOINT}/${userId}/status`,
        {
            is_active: isActive,
        }
    )

    return response.data;
};

export const updateUserRoles = async (userId, roles) => {
    const response = await api.patch(
        `${USER_ENDPOINT}/${userId}/roles`,
        {
            roles,
        }
    );

    return response.data;
}