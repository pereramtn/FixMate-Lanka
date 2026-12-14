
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

// Public routes
router.get("/", getProviders);
router.get("/:id", getProviderById);

// Provider-only route
router.patch(
    "/me",
    protect,
    authorizeRoles("provider"),
    updateMyProviderProfile
);

module.exports = router;
