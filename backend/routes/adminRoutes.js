
const express = require("express");
const router = express.Router();

const {
    getPendingProviders,
    updateProviderVerification
} = require("../controllers/adminController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// All routes below require Admin login
router.use(protect, authorizeRoles("admin"));

// Get pending providers
router.get("/providers/pending", getPendingProviders);

// Approve or reject provider
router.patch(
    "/providers/:id/verification",
    updateProviderVerification
);

module.exports = router;
