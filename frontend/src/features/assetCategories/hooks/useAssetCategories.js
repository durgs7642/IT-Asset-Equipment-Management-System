import  {useState, useEffect, useCallback} from "react";

import {
    getCategories,
    createCategory,
    updateCategory,
    updateCategoryStatus,
} from "../assetCategoryApi.js";

export const useAssetCategories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState(null);

    const fetchCategories = useCallback( async () => {
        setLoading(true);
        setError(null);

        try{
            const response = await getCategories();
            setCategories(response.data);
            return true;
        }catch(error) {
            setError(
                error.response?.data?.message || "Failed to fetch asset categories."
            );
            return false;
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(()=> {
        let active = true;
        const loadCategories = async () => {
            try{
                const response = await getCategories();
                if(active) {
                    setCategories(response.data);
                }
            }catch (error) {
                if(active) {
                    setError(
                        error.response?.data?.message || "Failed to fetch asset categories."
                    );
                }
            } finally {
                if(active) {
                    setLoading(false);
                }
            }
        }

        loadCategories();

        return () => {
            active = false;
        };
    }, []);

    const executeMutation = async ( mutation, fallbackMessage) => {
        setSubmitting(true);

        try{
            const response = await mutation();
            const refreshed = await fetchCategories();

            return {
                success: true,
                message: response.message,
                refreshed,
            };
        } catch(error){
            return {
                success: false,
                message: error.response?.data?.message || fallbackMessage,
                errors: error.response?.data?.errors || {},
            };
        } finally {
            setSubmitting(false);
        }
    };

    const addCategory = async (payload) => {
        return executeMutation( 
            ()=> createCategory(payload),
            "Failed to create asset category."
        );
    }

    const editCategory = async ( categoryId, payload) => {
        return executeMutation(
            ()=> updateCategory(categoryId, payload),
            "Failed to update asset category."
        );
    }

    const changeCategoryStatus = async ( categoryId, isActive) => {
        return executeMutation(
            ()=> updateCategoryStatus(categoryId, {
                is_active: isActive,
            }),
            "Failed to update asset category status."
        );
    };

    return {
        categories,
        loading,
        submitting,
        error,
        fetchCategories,
        addCategory,
        editCategory,
        changeCategoryStatus,
    };
}