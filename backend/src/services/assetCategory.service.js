
import {
    findAllCategories,
    findCategoryById,
    findCategoryByName,
    findActiveCategories,
    createCategory,
    updateCategory,
    updateCategoryStatus,
} from "../models/assetCategoryModel.js";


const createServiceError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}


const validateCategoryExists = async(categoryId) => {
    const category = await findCategoryById(categoryId);

    if(!category){
        throw createServiceError(
            "Asset category not found.",
            404
        );
    }
    return category;
}


const validateUniqueCategoryName = async (name, excludedCategoryId = null) => {
    const existingCategory = await findCategoryByName(name);

    if(existingCategory && existingCategory.id !== excludedCategoryId) {
        throw createServiceError(
            "Asset category with this name already exists.",
            409
        );
        
    }
}


export const getCategories = async () => {
    return await findAllCategories();
}

export const getCategory = async (categoryId) => {
    return await validateCategoryExists(categoryId);
}

export const getActiveCategories = async () => {

    return await findActiveCategories();
};

export const addCategory = async (name, description) => {
    await validateUniqueCategoryName(name);

    return await createCategory(name, description);
};


export const editCategory = async (categoryId, name, description) => {
    await validateCategoryExists(categoryId);
    await validateUniqueCategoryName(name, categoryId);

    const updatedCategory = await updateCategory(categoryId, name, description) ;

    if(!updatedCategory){
        throw createServiceError(
            "Asset category not found",
            404
        );
    }
    return updatedCategory;
}


export const changeCategoryStatus = async (categoryId, isActive) => {
    const category = await validateCategoryExists(categoryId);
    if(category.is_active === isActive){
        return category;
    }

    const updatedCategory = await updateCategoryStatus(
        categoryId, isActive
    );

    if(!updatedCategory){
        throw createServiceError(
            "Asset category not found",
            404
        );
    }

    return updatedCategory;
}