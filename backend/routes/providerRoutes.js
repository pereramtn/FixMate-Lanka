
const express = require("express");
const router = express.Router();

const {
    getProviders,
    getProviderById,
    updateMyProviderProfile
} = require("../controllers/providerController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    validateProviderProfile
} = require("../middleware/validateProvider");

// Public routes
router.get("/", getProviders);
router.get("/:id", getProviderById);

// Provider-only route
router.patch(
    "/me",
    protect,
    authorizeRoles("provider"),
    validateProviderProfile,
    updateMyProviderProfile
);

module.exports = router;
