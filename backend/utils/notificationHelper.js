
const Notification = require("../models/Notification");

const createNotification = async ({
    recipient,
    sender = null,
    booking = null,
    title,
    message,
    type = "general"
}) => {
    try {
        const notification = await Notification.create({
            recipient,
            sender,
            booking,
            title,
            message,
            type
        });

        return notification;

    } catch (error) {
        // Notification failure should not interrupt the booking process
        console.error("Notification Creation Error:", error.message);
        return null;
    }
};

module.exports = createNotification;
