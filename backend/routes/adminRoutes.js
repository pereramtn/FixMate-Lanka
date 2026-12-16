
const express = require("express");
const router = express.Router();

const {
    getPendingProviders,
    updateProviderVerification,
    getDashboardStats,
    getAllUsers,
    updateUserStatus
} = require("../controllers/adminController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// All routes require Admin authentication
router.use(protect, authorizeRoles("admin"));

// Dashboard statistics
router.get("/dashboard", getDashboardStats);

// User management
router.get("/users", getAllUsers);

router.patch(
    "/users/:id/status",
    updateUserStatus
);

// Provider management
router.get("/providers/pending", getPendingProviders);

router.patch(
    "/providers/:id/verification",
    updateProviderVerification
);

module.exports = router;
