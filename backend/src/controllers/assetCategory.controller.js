import { z } from "zod";
import {
    getCategories,
    getCategory,
    getActiveCategories,
    addCategory,
    editCategory,
    changeCategoryStatus,
} from "../services/assetCategory.service.js";

import {
    createCategorySchema,
    updateCategorySchema,
    updateCategoryStatusSchema,
    categoryIdSchema,
} from "../validators/assetCategory.validator.js";


const handleValidationError = (res, error) => {

    const { fieldErrors, formErrors } = z.flattenError(error);

    return res.status(400).json({
        success: false,
        message: formErrors[0] || "Validation failed.",
        errors: fieldErrors,
    });
};


const handleControllerError = (res, error) => {
    if(error.code === "23505" && error.constraint === "idx_asset_categories_name_lowe"){
        return res.status(409).json({
            success:false,
            message: "Asset category with this name already exists.",
        });
    }

    if([400, 404, 409].includes(error.statusCode)) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
        });
    }

    console.error("Asset Category Controller Error:", error);

    return res.status(500).json({
        success: false,
        message: "Internal server error.",
    });
}


export const getAllCategories = async (req, res) => {
    try{
        const categories = await getCategories();
        return res.status(200).json({
            success: true,
            data: categories,
        });
    } catch(error){
        return handleControllerError(res, error);
    }
}

export const getActiveCategoryList = async (req, res) => {

    try {

        const categories = await getActiveCategories();

        return res.status(200).json({
            success: true,
            data: categories,
        });

    } catch (error) {
        return handleControllerError(res, error);
    }
};


export const getCategoryDetails = async (req, res) => {
    try{
        const validation = categoryIdSchema.safeParse(
            req.params
        );

        if(!validation.success){
            return handleValidationError(
                res,
                validation.error
            );
        }

        const {id} = validation.data;

        const category = await getCategory(id);

        return res.status(200).json({
            success: true,
            data: category,
        });
    } catch (error){
        return handleControllerError(res, error);
    }
}

export const createNewCategory = async (req, res) => {
    try{
        const validation = createCategorySchema.safeParse(
            req.body
        );

        if(!validation.success) {
            return handleValidationError(
                res,
                validation.error
            );
        }

        const { name, description } = validation.data;

        const category = await addCategory(
            name, 
            description
        );

        return res.status(201).json({
            success: true,
            message: "Asset category created successfully.",
            data: category,
        });
    } catch(error) {
        return handleControllerError(res, error);
    }
};

export const updateCategoryDetails = async (req, res) => {
    try{
        const paramsValidation = categoryIdSchema.safeParse(
            req.params
        );

        if(!paramsValidation.success) {
            return handleValidationError(
                res,
                paramsValidation.error
            );
        }

        const bodyValidation = updateCategorySchema.safeParse(
            req.body
        );

        if(!bodyValidation.success){
            return handleValidationError(
                res,
                bodyValidation.error
            );
        }

        const {id} = paramsValidation.data;
        const {name, description} = bodyValidation.data;

        const category = await editCategory(
            id, 
            name,
            description
        );

        return res.status(200).json({
            success: true,
            message: "Asset category updated successfully.",
            data: category,
        });
    } catch(error){
        return handleControllerError(res, error);
    }
};

export const updateCategoryActiveStatus = async (req, res) => {
    try{
        const paramsValidation = categoryIdSchema.safeParse(
            req.params
        );
        if (!paramsValidation.success) {
            return handleValidationError(
                res,
                paramsValidation.error
            );
        }

        const bodyValidation = updateCategoryStatusSchema.safeParse(req.body);

        if (!bodyValidation.success) {
            return handleValidationError(
                res,
                bodyValidation.error
            );
        }

        const { id } = paramsValidation.data;
        const { is_active } = bodyValidation.data;

        const category = await changeCategoryStatus(
            id,
            is_active
        );


        return res.status(200).json({
            success: true,
            message: is_active ? "Asset category activated successfully" : "Asset category deactivated successfully",
            data: category,
        });
    } catch(error) {
        return handleControllerError(res, error);
    }
};