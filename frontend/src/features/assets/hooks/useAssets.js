import { useState, useEffect, useCallback} from "react";

import { useAuth } from "@/features/auth/hooks/useAuth";

import {
    getAssets,
    createAsset,
    updateAsset,
    updateAssetStatus,
} from "../assetApi.js";

import {
    getActiveCategories,
} from "@/features/assetCategories/assetCategoryApi";


const ASSET_VIEW_ROLES = [ "ADMIN", "IT_MANAGER", "IT_SUPPORT",];

const ASSET_MANAGE_ROLES = [ "ADMIN", "IT_MANAGER",];


export const useAssets = () => {

    const { user } = useAuth();
    const roles = user?.roles ?? [];

    const canViewAssets = roles.some((role) =>
        ASSET_VIEW_ROLES.includes(role)
    );

    const canManageAssets = roles.some((role) =>
        ASSET_MANAGE_ROLES.includes(role)
    );


    const [assets, setAssets] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");


    const loadAssetData = useCallback(async () => {

        const [assetsResponse, categoriesResponse] =
            await Promise.all([
                getAssets(),

                canManageAssets
                    ? getActiveCategories()
                    : Promise.resolve({ data: [] }),
            ]);

        return {
            assets: assetsResponse.data ?? [],
            categories: categoriesResponse.data ?? [],
        };

    }, [canManageAssets]);



    useEffect(() => {

        let active = true;

        const initializeAssets = async () => {

            setAssets([]);
            setCategories([]);
            setError("");

            if (!canViewAssets) {
                setLoading(false);
                return;
            }

            setLoading(true);

            try {
                const data = await loadAssetData();
                if (!active) return;

                setAssets(data.assets);
                setCategories(data.categories);

            } catch (error) {

                if (!active) return;

                setError( error.response?.data?.message || "Unable to fetch asset inventory.");

            } finally {

                if (active) {
                    setLoading(false);
                }
            }
        };

        initializeAssets();

        return () => {
            active = false;
        };

    }, [
        canViewAssets,
        loadAssetData,
        user?.id,
    ]);


    const fetchAssets = useCallback(async () => {

        if (!canViewAssets) {
            return false;
        }

        setLoading(true);
        setError("");

        try {

            const data = await loadAssetData();

            setAssets(data.assets);
            setCategories(data.categories);

            return true;

        } catch (error) {

            setError(
                error.response?.data?.message ||
                "Unable to refresh asset inventory."
            );

            return false;

        } finally {

            setLoading(false);
        }

    }, [canViewAssets, loadAssetData]);


    const executeMutation = async ( mutation, fallbackMessage) => {

        if (!canManageAssets) {
              return {
                success: false,
                message:
                    "You do not have permission to manage assets.",
                errors: {},
            };
        }

        setSubmitting(true);
        try {

            const response = await mutation();
            const refreshed = await fetchAssets();

            return {
                success: true,
                message: response.message || fallbackMessage,
                refreshed,
            };

        } catch (error) {

            return {
                success: false,
                message:
                    error.response?.data?.message ||
                    "Unable to complete the asset operation.",
                errors:
                    error.response?.data?.errors || {},
            };

        } finally {

            setSubmitting(false);
        }
    };


    const addAsset = async (assetData) => {

        return executeMutation(
            () => createAsset(assetData),
            "Asset registered successfully."
        );
    };


    const editAsset = async (assetId, assetData) => {

        return executeMutation(
            () => updateAsset(assetId, assetData),
            "Asset details updated successfully."
        );
    };

    const changeAssetStatus = async (assetId, status) => {

        return executeMutation(
            () => updateAssetStatus(assetId, status),
            "Asset status updated successfully."
        );
    };


    return {
        assets,
        categories,
        loading,
        submitting,
        error,
        canViewAssets,
        canManageAssets,
        fetchAssets,
        addAsset,
        editAsset,
        changeAssetStatus,
    };
};