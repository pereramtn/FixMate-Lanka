
const express = require("express");
const router = express.Router();

const {
    getMyNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification
} = require("../controllers/notificationController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// All notification routes require authentication
router.use(protect, authorizeRoles("customer", "provider"));

// Get logged-in user's notifications
router.get("/", getMyNotifications);

// Mark all notifications as read
router.patch("/read-all", markAllNotificationsAsRead);

// Mark one notification as read
router.patch("/:id/read", markNotificationAsRead);

// Delete one notification
router.delete("/:id", deleteNotification);

module.exports = router;
