
const mongoose = require("mongoose");
const Notification = require("../models/Notification");

// @desc    Get logged-in user's notifications
// @route   GET /api/notifications
// @access  Customer / Provider

const getMyNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            recipient: req.user._id
        })
            .populate("sender", "fullName")
            .populate("booking", "serviceTitle status")
            .sort({ createdAt: -1 })
            .limit(50);

        const unreadCount = await Notification.countDocuments({
            recipient: req.user._id,
            isRead: false
        });

        return res.status(200).json({
            success: true,
            count: notifications.length,
            unreadCount,
            notifications
        });

    } catch (error) {
        console.error("Get Notifications Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve notifications."
        });
    }
};


// @desc    Mark one notification as read
// @route   PATCH /api/notifications/:id/read
// @access  Customer / Provider

const markNotificationAsRead = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID."
            });
        }

        const notification = await Notification.findOneAndUpdate(
            {
                _id: id,
                recipient: req.user._id
            },
            {
                $set: { isRead: true }
            },
            {
                new: true
            }
        );

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification marked as read.",
            notification
        });

    } catch (error) {
        console.error("Mark Notification Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to update notification."
        });
    }
};


// @desc    Mark all notifications as read
// @route   PATCH /api/notifications/read-all
// @access  Customer / Provider

const markAllNotificationsAsRead = async (req, res) => {
    try {
        await Notification.updateMany(
            {
                recipient: req.user._id,
                isRead: false
            },
            {
                $set: { isRead: true }
            }
        );

        return res.status(200).json({
            success: true,
            message: "All notifications marked as read."
        });

    } catch (error) {
        console.error("Mark All Notifications Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to update notifications."
        });
    }
};


// @desc    Delete one notification
// @route   DELETE /api/notifications/:id
// @access  Customer / Provider

const deleteNotification = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID."
            });
        }

        const notification = await Notification.findOneAndDelete({
            _id: id,
            recipient: req.user._id
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification deleted successfully."
        });

    } catch (error) {
        console.error("Delete Notification Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to delete notification."
        });
    }
};


module.exports = {
    getMyNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification
};
