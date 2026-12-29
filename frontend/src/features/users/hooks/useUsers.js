import { useCallback, useEffect, useState } from "react";
import {
    getUsers,
    createUser,
    updateUser,
    updateUserStatus,
    updateUserRoles,
} from "../userApi.js";

import { getDepartments } from "@/features/departments/departmentApi.js";


const getFetchErrorMessage = (requestError) => {
    return (
        requestError.response?.data?.message || "Failed to fetch employee data."
    );
}

export const useUsers = () => {
    const [users, setUsers] = useState([]);
    const [departments, setDepartments] = useState([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => {
        let active = true;

        Promise.all([
            getUsers(),
            getDepartments(),
        ]).then(([usersData, departmentsData]) => {
            if(!active) return ;
            setUsers(usersData);
            setDepartments(departmentsData);
        })
        .catch((reportError) => {
            if(!active) return ;
            setError(getFetchErrorMessage(reportError));
        })
        .finally(()=> {
            if(active){
                setLoading(false);
            }
        });

        return () => {
            active = false;
        };
    }, []);

    const fetchUsers = useCallback( async () => {
        setLoading(true);
        setError("");

        try{
            const [usersData, departmentsData] = await Promise.all([
                getUsers(),
                getDepartments(),
            ]);

            setUsers(usersData);
            setDepartments(departmentsData);

            return true;
        } catch(requestError) {
            setError(getFetchErrorMessage(requestError));
            return false ;
        }finally {
            setLoading(false);
        }
    }, []);


    const executeMutation = async (operation) => {
        setSubmitting(true);

        try{
            const result = await operation();

            const refreshed = await fetchUsers();
            return {
                success: true,
                message: result.message,
                refreshed,
            };
        } catch( requestError){
            return {
                success: false,
                message: requestError.response?.data?.message || "Employee operation failed. Please try again",

                errors: requestError.response?.data?.errors || {},
            };
        } finally {
            setSubmitting(false);
        }
    }


    const addUser = (payload) => {
        return executeMutation(()=> 
        createUser(payload));
    };



    const editUser = (userId, payload ) => {
        return executeMutation(() => updateUser(userId, payload));
    }

    const changeUserStatus = (userId, isActive) => {
        return executeMutation(()=> updateUserStatus(userId, isActive));
    }


    const changeUserRoles = (userId, roles) => {
        return executeMutation(() => updateUserRoles(userId, roles));

    }

    return {
        users,
        departments,
        loading,
        submitting,
        error,
        fetchUsers,
        addUser,
        editUser,
        changeUserStatus,
        changeUserRoles,
    }
}