
const express = require("express");
const router = express.Router();

const {
    createBooking,
    getProviderBookings,
    respondToBooking,
    getMyBookings,
    cancelMyBooking,
    updateBookingProgress,
    getAllBookings,
    getBookingDetails,
    adminCancelBooking
} = require("../controllers/bookingController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    validateCreateBooking,
    validateBookingId,
    validateAdminCancellation
} = require("../middleware/validateBooking");

// Customer creates a service request
router.post(
    "/",
    protect,
    authorizeRoles("customer"),
    validateCreateBooking,
    createBooking
);

// Provider views received bookings
router.get(
    "/provider",
    protect,
    authorizeRoles("provider"),
    getProviderBookings
);

// Provider accepts or rejects a booking
router.patch(
    "/:id/respond",
    protect,
    authorizeRoles("provider"),
    validateBookingId,
    respondToBooking
);

// Customer views their bookings
router.get(
    "/my-bookings",
    protect,
    authorizeRoles("customer"),
    getMyBookings
);

// Customer cancels a booking
router.patch(
    "/:id/cancel",
    protect,
    authorizeRoles("customer"),
    validateBookingId,
    cancelMyBooking
);

// Provider updates booking progress
router.patch(
    "/:id/progress",
    protect,
    authorizeRoles("provider"),
    validateBookingId,
    updateBookingProgress
);

// ADMIN BOOKING MANAGEMENT

// Admin views all bookings
router.get(
    "/admin",
    protect,
    authorizeRoles("admin"),
    getAllBookings
);

// Admin views individual booking details
router.get(
    "/admin/:id",
    protect,
    authorizeRoles("admin"),
    validateBookingId,
    getBookingDetails
);

// Admin cancels a booking
router.patch(
    "/admin/:id/cancel",
    protect,
    authorizeRoles("admin"),
    validateBookingId,
    validateAdminCancellation,
    adminCancelBooking
);

module.exports = router;
