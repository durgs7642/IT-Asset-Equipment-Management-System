import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
    withCredentials: true,
});

function normalizeUser(user) {
    return {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        roles: user.roles,
    };
}

export async function getCurrentUser() {
    const response = await api.get("/auth/me");
    return normalizeUser(response.data.user);
}

export async function signIn(email, password) {
    const response = await api.post("/auth/login", { email, password });
    return normalizeUser(response.data.user);
}

export async function register(fullName, email, password, role) {
    const response = await api.post("/auth/register", {
        full_name: fullName,
        email,
        password,
        role,
    });
    return response.data;
}

export async function signOut() {
    await api.post("/auth/logout");
}
