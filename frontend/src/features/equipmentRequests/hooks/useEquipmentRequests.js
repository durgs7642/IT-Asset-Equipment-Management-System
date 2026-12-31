import {
    useState,
    useEffect,
    useCallback,
    useRef,
} from "react";

import { useAuth } from "@/features/auth/hooks/useAuth.js";

import {
    getEquipmentRequests,
    getMyEquipmentRequests,
    createEquipmentRequest,
    approveEquipmentRequest,
    rejectEquipmentRequest,
    cancelEquipmentRequest,
} from "../equipmentRequestApi.js";

import {
    getActiveCategories,
} from "@/features/assetCategories/assetCategoryApi.jsx";


const REQUEST_VIEW_ALL_ROLES = [
    "ADMIN",
    "IT_MANAGER",
    "IT_SUPPORT",
];

const REQUEST_REVIEW_ROLES = [
    "ADMIN",
    "IT_MANAGER",
];


const getErrorResult = (error, fallbackMessage) => ({
    success: false,
    message:
        error.response?.data?.message ||
        error.message ||
        fallbackMessage,
    errors: error.response?.data?.errors || {},
});


const INITIAL_FETCH_STATE = {
    key: null,
    data: [],
    loading: true,
    error: "",
};


export const useEquipmentRequests = () => {
    const { user } = useAuth();
    const userId = user?.id;
    const roles = user?.roles || [];
    const canViewAllRequests = roles.some(
        (role) => REQUEST_VIEW_ALL_ROLES.includes(role)
    );

    const canReviewRequests = roles.some(
        (role) => REQUEST_REVIEW_ROLES.includes(role)
    );

    const requestKey = userId
        ? `${userId}:${canViewAllRequests ? "ALL" : "OWN"}`
        : null;

    const categoryKey = userId || null;

    const [requestState, setRequestState] =
        useState(INITIAL_FETCH_STATE);

    const [categoryState, setCategoryState] =
        useState(INITIAL_FETCH_STATE);

    const [submitting, setSubmitting] = useState(false);

    const mutationInProgress = useRef(false);
    const requestVersion = useRef(0);
    const categoryVersion = useRef(0);

    const isCurrentRequestScope = requestState.key === requestKey;

    const requests = userId && isCurrentRequestScope ? requestState.data : [];

    const loading = Boolean(
        userId &&
        (
            !isCurrentRequestScope ||
            requestState.loading
        )
    );

    const error = userId && isCurrentRequestScope ? requestState.error : "";

    const isCurrentCategoryScope = categoryState.key === categoryKey;
    const categories = userId && isCurrentCategoryScope ? categoryState.data : [];
    const categoriesLoading = Boolean(
        userId &&
        (
            !isCurrentCategoryScope ||
            categoryState.loading
        )
    );

    const categoriesError = userId && isCurrentCategoryScope ? categoryState.error : "";


    const loadRequests = useCallback(async () => {
        if (!userId) return false;
        const version = ++requestVersion.current;

        try {
            const response = canViewAllRequests ? await getEquipmentRequests() : await getMyEquipmentRequests();
            if (version !== requestVersion.current) {
                return false;
            }


            setRequestState({
                key: requestKey,
                data: response.data || [],
                loading: false,
                error: "",
            });

            return true;

        } catch (error) {

            if (version !== requestVersion.current) {
                return false;
            }


            const result = getErrorResult(
                error,
                "Failed to fetch equipment requests."
            );


            setRequestState((previous) => ({

                key: requestKey,
                data: previous.key === requestKey
                    ? previous.data
                    : [],
                loading: false,
                error: result.message,
            }));


            return false;
        }

    }, [
        userId,
        requestKey,
        canViewAllRequests,
    ]);


    const loadCategories = useCallback(async () => {
        if (!userId) return false;
        const version = ++categoryVersion.current;
        try {
            const response = await getActiveCategories();
            if (version !== categoryVersion.current) {
                return false;
            }
            setCategoryState({
                key: categoryKey,
                data: response.data || [],
                loading: false,
                error: "",
            });

            return true;

        } catch (error) {
            if (version !== categoryVersion.current) {
                return false;
            }

            const result = getErrorResult( error, "Failed to fetch asset categories.");

            setCategoryState((previous) => ({
                key: categoryKey,
                data: previous.key === categoryKey ? previous.data : [],
                loading: false,
                error: result.message,
            }));


            return false;
        }

    }, [
        userId,
        categoryKey,
    ]);


    const fetchRequests = useCallback(async () => {
        if (!userId) return false;

        setRequestState((previous) => ({
            key: requestKey,
            data: previous.key === requestKey
                ? previous.data
                : [],
            loading: true,
            error: "",
        }));


        return loadRequests();
    }, [
        userId,
        requestKey,
        loadRequests,
    ]);


    const fetchCategories = useCallback(async () => {
        if (!userId) return false;
        setCategoryState((previous) => ({
            key: categoryKey,
            data: previous.key === categoryKey  ? previous.data : [],
            loading: true,
            error: "",
        }));


        return loadCategories();

    }, [
        userId,
        categoryKey,
        loadCategories,
    ]);


    useEffect(() => {

        if (!userId) return;
        loadRequests();
        return () => {
            requestVersion.current += 1;
        };

    }, [
        userId,
        loadRequests,
    ]);


    useEffect(() => {
        if (!userId) return;
        loadCategories();
        return () => {
            categoryVersion.current += 1;
        };

    }, [
        userId,
        loadCategories,
    ]);

    const executeMutation = async (
        mutation,
        successMessage,
        fallbackMessage
    ) => {

        if (!userId) {
            return {
                success: false,
                message: "Authentication required.",
                errors: {},
            };
        }

        if (mutationInProgress.current) {
            return {
                success: false,
                message: "Another operation is in progress.",
                errors: {},
            };
        }


        mutationInProgress.current = true;
        setSubmitting(true);

        try {

            const response = await mutation();
            const refreshed = await fetchRequests();

            return {
                success: true,
                message: response.message || successMessage,
                data: response.data,
                refreshed,
            };

        } catch (error) {

            return getErrorResult(
                error,
                fallbackMessage
            );

        } finally {
            mutationInProgress.current = false;
            setSubmitting(false);
        }
    };

    const addRequest = async (requestData) => {

        return executeMutation(

            () => createEquipmentRequest(requestData),
            "Equipment request submitted successfully.",
            "Failed to submit equipment request."
        );
    };


    const approveRequest = async (
        requestId,
        reviewData = {}
    ) => {

        if (!canReviewRequests) {
            return {
                success: false,
                message: "You do not have permission to approve requests.",
                errors: {},
            };
        }


        return executeMutation(
            () => approveEquipmentRequest(
                requestId,
                reviewData
            ),
            "Equipment request approved successfully.",
            "Failed to approve equipment request."
        );
    };



    const rejectRequest = async (
        requestId,
        reviewData
    ) => {

        if (!canReviewRequests) {
            return {
                success: false,
                message: "You do not have permission to reject requests.",
                errors: {},
            };
        }


        return executeMutation(

            () => rejectEquipmentRequest(
                requestId,
                reviewData
            ),
            "Equipment request rejected successfully.",
            "Failed to reject equipment request."
        );
    };


    const cancelRequest = async (requestId) => {
        return executeMutation(
            () => cancelEquipmentRequest(requestId),
            "Equipment request cancelled successfully.",
            "Failed to cancel equipment request."
        );
    };


    const canApproveRequest = (request) => {

        return Boolean(
            userId &&
            canReviewRequests &&
            request?.status === "PENDING" &&
            request?.requested_by !== userId
        );
    };




    const canRejectRequest = (request) => {

        return canApproveRequest(request);
    };



    const canCancelRequest = (request) => {

        return Boolean(
            userId &&
            request?.status === "PENDING" &&
            request?.requested_by === userId
        );
    };


    return {
        requests,
        categories,
        loading,
        categoriesLoading,
        submitting,
        error,
        categoriesError,
        canViewAllRequests,
        canReviewRequests,
        canApproveRequest,
        canRejectRequest,
        canCancelRequest,
        fetchRequests,
        fetchCategories,
        addRequest,
        approveRequest,
        rejectRequest,
        cancelRequest,
    };
};