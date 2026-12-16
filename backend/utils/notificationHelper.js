
const Notification = require("../models/Notification");
const { getIO } = require("../config/socket");

const createNotification = async ({
    recipient,
    sender = null,
    booking = null,
    title,
    message,
    type = "general"
}) => {
    try {
        // Save notification to MongoDB
        const notification = await Notification.create({
            recipient,
            sender,
            booking,
            title,
            message,
            type
        });

        // Send real-time notification
        try {
            const io = getIO();

            io.to(String(recipient)).emit(
                "new_notification",
                notification
            );

            console.log("Real-time notification sent!");
        } catch (socketError) {
            console.error(
                "Socket notification failed:",
                socketError.message
            );
        }

        return notification;

    } catch (error) {
        console.error(
            "Notification Creation Error:",
            error.message
        );

        return null;
    }
};

module.exports = createNotification;
