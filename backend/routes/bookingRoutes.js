
const express = require("express");
const router = express.Router();

const {
    createBooking,
    getProviderBookings,
    respondToBooking,
    getMyBookings,
    cancelMyBooking,
    updateBookingProgress
} = require("../controllers/bookingController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Customer creates a service request
router.post(
    "/",
    protect,
    authorizeRoles("customer"),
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
    cancelMyBooking
);

// Provider updates booking progress
router.patch(
    "/:id/progress",
    protect,
    authorizeRoles("provider"),
    updateBookingProgress
);

module.exports = router;
