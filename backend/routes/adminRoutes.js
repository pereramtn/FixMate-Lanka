
const express = require("express");
const router = express.Router();

// Admin Controllers
const {
    getPendingProviders,
    updateProviderVerification,
    getDashboardStats,
    getAllUsers,
    updateUserStatus
} = require("../controllers/adminController");

const {
    getAllReviews,
    deleteReview
} = require("../controllers/adminReviewController");

const {
    getAdminReports
} = require("../controllers/adminReportController");

// Provider Application Controllers
const {
    getProviderApplications,
    reviewProviderApplication
} = require("../controllers/adminProviderApplicationController");

// Provider Document Controller
const {
    getProviderApplicationDocument
} = require("../controllers/adminProviderDocumentController");

// Booking Controllers
const {
    getAllBookings,
    getBookingDetails,
    adminCancelBooking
} = require("../controllers/bookingController");

// Authentication Middleware
const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");


// ========================================
// ADMIN AUTHENTICATION
// ========================================

router.use(protect, authorizeRoles("admin"));


// ========================================
// DASHBOARD
// ========================================

router.get("/dashboard", getDashboardStats);


// ========================================
// USER MANAGEMENT
// ========================================

router.get("/users", getAllUsers);

router.patch("/users/:id/status", updateUserStatus);


// ========================================
// PROVIDER VERIFICATION
// ========================================

router.get("/providers/pending", getPendingProviders);

router.patch("/providers/:id/verification", updateProviderVerification);


// ========================================
// PROVIDER APPLICATION MANAGEMENT
// ========================================

router.get(
    "/provider-applications",
    getProviderApplications
);

router.patch(
    "/provider-applications/:id/review",
    reviewProviderApplication
);


// ========================================
// PROVIDER APPLICATION DOCUMENTS
// ========================================

router.get(
    "/provider-applications/:id/documents/:documentType",
    getProviderApplicationDocument
);


// ========================================
// BOOKING MANAGEMENT
// ========================================

// Get all bookings
router.get(
    "/bookings",
    getAllBookings
);

// Get single booking details
router.get(
    "/bookings/:id",
    getBookingDetails
);

// Cancel booking by admin
router.patch(
    "/bookings/:id/cancel",
    adminCancelBooking
);


// ========================================
// REVIEW MANAGEMENT
// ========================================

router.get(
    "/reviews",
    getAllReviews
);

router.delete(
    "/reviews/:id",
    deleteReview
);

// Admin Reports
router.get("/reports", getAdminReports);


module.exports = router;
