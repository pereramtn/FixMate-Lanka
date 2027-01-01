
const express = require("express");
const router = express.Router();

const {
    getCategories,
    getAllCategories,
    createCategory,
    updateCategory,
    deleteCategory
} = require("../controllers/categoryController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Public route
router.get("/", getCategories);

// Admin-only middleware
router.use("/admin", protect, authorizeRoles("admin"));

// Admin category management
router.get("/admin/categories", getAllCategories);
router.post("/admin/categories", createCategory);
router.patch("/admin/categories/:id", updateCategory);
router.delete("/admin/categories/:id", deleteCategory);

module.exports = router;
