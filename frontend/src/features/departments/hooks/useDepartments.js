import { useCallback, useEffect, useState } from "react";

import {
    getDepartments,
    createDepartment,
    updateDepartment,
    updateDepartmentStatus,
} from "../departmentApi";

const getFetchErrorMessage = (requestError) => {
    return (
        requestError.response?.data?.message ||
        "Failed to fetch departments."
    );
};

export const useDepartments = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;
        getDepartments()
            .then((data) => {
                if (!active) return;
                setDepartments(data);
            })
            .catch((requestError) => {
                if (!active) return;

                setError(getFetchErrorMessage(requestError));
            })
            .finally(() => {
                if (active) {
                    setLoading(false);
                }
            });

        return () => {
            active = false;
        };
    }, []);

    
    const fetchDepartments = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const data = await getDepartments();
            setDepartments(data);

            return true;
        } catch (requestError) {
            setError(getFetchErrorMessage(requestError));

            return false;
        } finally {
            setLoading(false);
        }
    }, []);

        
    const executeMutation = async (operation) => {
        setSubmitting(true);

        try {
            const result = await operation();

            const refreshed = await fetchDepartments();

            return {
                success: true,
                message: result.message,
                refreshed,
            };
        } catch (requestError) {
            return {
                success: false,
                message:
                    requestError.response?.data?.message ||
                    "Department operation failed. Please try again.",
            };
        } finally {
            setSubmitting(false);
        }
    };

    const addDepartment = (payload) => {
        return executeMutation(() =>
            createDepartment(payload)
        );
    };

    const editDepartment = (departmentId, payload) => {
        return executeMutation(() =>
            updateDepartment(departmentId, payload)
        );
    };

    const changeDepartmentStatus = (departmentId, isActive) => {
        return executeMutation(() =>
            updateDepartmentStatus(departmentId, isActive)
        );
    };

    return {
        departments,
        loading,
        submitting,
        error,
        fetchDepartments,
        addDepartment,
        editDepartment,
        changeDepartmentStatus,
    };
};