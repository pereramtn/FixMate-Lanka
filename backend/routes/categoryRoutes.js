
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

// Admin-only routes
router.use("/admin", protect, authorizeRoles("admin"));

router.get("/admin", getAllCategories);
router.post("/admin", createCategory);
router.patch("/admin/:id", updateCategory);
router.delete("/admin/:id", deleteCategory);

module.exports = router;
