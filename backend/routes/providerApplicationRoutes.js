
const express = require("express");
const router = express.Router();

const {
    submitProviderApplication,
    getMyProviderApplication
} = require("../controllers/providerApplicationController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const uploadProviderDocuments = require("../middleware/uploadProviderDocuments");

// Provider application submission
router.post(
    "/",
    protect,
    authorizeRoles("provider"),
    uploadProviderDocuments,
    submitProviderApplication
);

// Get logged-in provider's application status
router.get(
    "/me",
    protect,
    authorizeRoles("provider"),
    getMyProviderApplication
);

module.exports = router;
