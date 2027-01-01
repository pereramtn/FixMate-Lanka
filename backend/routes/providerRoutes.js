
const express = require("express");
const router = express.Router();

// Controllers
const {
    getProviders,
    getProviderById,
    updateMyProviderProfile
} = require("../controllers/providerController");

const {
    updateProviderProfilePhoto,
    getMyProviderProfilePhoto
} = require("../controllers/providerProfileController");

// Middleware
const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    validateProviderProfile
} = require("../middleware/validateProvider");

const uploadProviderProfilePhoto = require(
    "../middleware/uploadProviderProfilePhoto"
);


// ========================================
// PUBLIC PROVIDER ROUTES
// ========================================

// Get all providers
router.get("/", getProviders);

// Get provider by ID
router.get("/:id", getProviderById);


// ========================================
// PROVIDER-ONLY ROUTES
// ========================================

// Update provider profile details
router.patch(
    "/me",
    protect,
    authorizeRoles("provider"),
    validateProviderProfile,
    updateMyProviderProfile
);

// Get logged-in provider's profile photo
router.get(
    "/me/profile-photo",
    protect,
    authorizeRoles("provider"),
    getMyProviderProfilePhoto
);

// Update logged-in provider's profile photo
router.patch(
    "/profile-photo",
    protect,
    authorizeRoles("provider"),
    uploadProviderProfilePhoto,
    updateProviderProfilePhoto
);


module.exports = router;
