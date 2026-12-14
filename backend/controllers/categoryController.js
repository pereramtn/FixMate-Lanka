
const mongoose = require("mongoose");
const Category = require("../models/Category");

// @desc    Get active categories
// @route   GET /api/categories
// @access  Public

const getCategories = async (req, res, next) => {
    try {
        const categories = await Category.find({
            isActive: true
        }).sort({ name: 1 });

        res.status(200).json({
            success: true,
            count: categories.length,
            categories
        });

    } catch (error) {
        next(error);
    }
};


// @desc    Get all categories (including inactive)
// @route   GET /api/admin/categories
// @access  Admin

const getAllCategories = async (req, res, next) => {
    try {
        const categories = await Category.find().sort({
            createdAt: -1
        });

        res.status(200).json({
            success: true,
            count: categories.length,
            categories
        });

    } catch (error) {
        next(error);
    }
};


// @desc    Create category
// @route   POST /api/admin/categories
// @access  Admin

const createCategory = async (req, res, next) => {
    try {
        const { name, description, icon } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Category name is required."
            });
        }

        const category = await Category.create({
            name: name.trim(),
            description,
            icon
        });

        res.status(201).json({
            success: true,
            message: "Category created successfully.",
            category
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "This category already exists."
            });
        }

        next(error);
    }
};


// @desc    Update category
// @route   PATCH /api/admin/categories/:id
// @access  Admin

const updateCategory = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID."
            });
        }

        const allowedFields = [
            "name",
            "description",
            "icon",
            "isActive"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (
            updates.name !== undefined &&
            (typeof updates.name !== "string" || !updates.name.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Category name cannot be empty."
            });
        }

        if (updates.name) {
            updates.name = updates.name.trim();
        }

        if (
            updates.isActive !== undefined &&
            typeof updates.isActive !== "boolean"
        ) {
            return res.status(400).json({
                success: false,
                message: "isActive must be true or false."
            });
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Please provide fields to update."
            });
        }

        const category = await Category.findByIdAndUpdate(
            id,
            updates,
            {
                new: true,
                runValidators: true
            }
        );

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Category updated successfully.",
            category
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "This category name already exists."
            });
        }

        next(error);
    }
};


// @desc    Deactivate category
// @route   DELETE /api/admin/categories/:id
// @access  Admin

const deleteCategory = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID."
            });
        }

        const category = await Category.findByIdAndUpdate(
            id,
            { isActive: false },
            { new: true }
        );

        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found."
            });
        }

        res.status(200).json({
            success: true,
            message: "Category deactivated successfully.",
            category
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getCategories,
    getAllCategories,
    createCategory,
    updateCategory,
    deleteCategory
};
