
const mongoose = require("mongoose");
const Booking = require("../models/Booking");
const User = require("../models/User");
const Category = require("../models/Category");
const createNotification = require("../utils/notificationHelper");
const sendEmail = require("../utils/emailService");


// CREATE SERVICE BOOKING
// POST /api/bookings
// ACCESS: Customer

const createBooking = async (req, res) => {
    try {
        const {
            provider,
            category,
            serviceTitle,
            description,
            serviceLocation,
            preferredDate,
            preferredTime,
            estimatedBudget
        } = req.body;

        if (
            !provider ||
            !category ||
            !serviceTitle ||
            !description ||
            !serviceLocation?.address ||
            !serviceLocation?.city ||
            !serviceLocation?.district ||
            !preferredDate ||
            !preferredTime
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required booking details."
            });
        }

        if (
            !mongoose.isValidObjectId(provider) ||
            !mongoose.isValidObjectId(category)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid provider or category ID."
            });
        }

        const providerUser = await User.findOne({
            _id: provider,
            role: "provider",
            accountStatus: "active",
            providerVerificationStatus: "approved"
        });

        if (!providerUser) {
            return res.status(404).json({
                success: false,
                message: "Verified service provider not found."
            });
        }

        const categoryExists = await Category.findOne({
            _id: category,
            isActive: true
        });

        if (!categoryExists) {
            return res.status(404).json({
                success: false,
                message: "Service category not found."
            });
        }

        const selectedDate = new Date(preferredDate);

        if (
            Number.isNaN(selectedDate.getTime()) ||
            selectedDate <= new Date()
        ) {
            return res.status(400).json({
                success: false,
                message: "Please select a valid future date."
            });
        }

        if (
            estimatedBudget !== undefined &&
            (
                !Number.isFinite(Number(estimatedBudget)) ||
                Number(estimatedBudget) < 0
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid estimated budget."
            });
        }

        const booking = await Booking.create({
            customer: req.user._id,
            provider,
            category,
            serviceTitle,
            description,
            serviceLocation,
            preferredDate: selectedDate,
            preferredTime,
            estimatedBudget: estimatedBudget ?? 0
        });

        const populatedBooking = await Booking.findById(booking._id)
            .populate("customer", "fullName email phone")
            .populate("provider", "fullName email phone")
            .populate("category", "name slug");

        // Send email notification to service provider
        await sendEmail({
            to: populatedBooking.provider.email,
            subject: "New Service Request - FixMate Lanka",
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; border: 1px solid #eee; border-radius: 10px;">

                    <h2 style="color: #A65324;">
                        FixMate Lanka
                    </h2>

                    <h3>New Service Request Received!</h3>

                    <p>Hello ${populatedBooking.provider.fullName},</p>

                    <p>
                        You have received a new service request from
                        <strong>${populatedBooking.customer.fullName}</strong>.
                    </p>

                    <hr>

                    <h3>Booking Details</h3>

                    <p><strong>Service:</strong> ${populatedBooking.serviceTitle}</p>

                    <p><strong>Category:</strong> ${populatedBooking.category.name}</p>

                    <p><strong>Description:</strong> ${populatedBooking.description}</p>

                    <p><strong>Preferred Date:</strong> ${new Date(populatedBooking.preferredDate).toLocaleDateString("en-GB")}</p>

                    <p><strong>Preferred Time:</strong> ${populatedBooking.preferredTime}</p>

                    <p><strong>Estimated Budget:</strong> LKR ${populatedBooking.estimatedBudget}</p>

                    <p>
                        <strong>Location:</strong>
                        ${populatedBooking.serviceLocation.address},
                        ${populatedBooking.serviceLocation.city},
                        ${populatedBooking.serviceLocation.district}
                    </p>

                    <hr>

                    <p>
                        Please log in to your FixMate Lanka account
                        to review and respond to this request.
                    </p>

                    <p style="color: #777;">
                        Your Trusted Local Experts, Just a Click Away!
                    </p>

                </div>
            `
        });

        // Notify service provider about the new booking
        await createNotification({
            recipient: provider,
            sender: req.user._id,
            booking: booking._id,
            title: "New Service Request",
            message: `${req.user.fullName} has submitted a new service request: ${serviceTitle}.`,
            type: "booking_request"
        });

        return res.status(201).json({
            success: true,
            message: "Service request submitted successfully.",
            booking: populatedBooking
        });

    } catch (error) {
        console.error("Create Booking Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to submit service request."
        });
    }
};


// GET CUSTOMER BOOKINGS
// GET /api/bookings/my-bookings
// ACCESS: Customer

const getMyBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({
            customer: req.user._id
        })
            .populate("provider", "fullName phone email providerProfile")
            .populate("category", "name slug")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error("Get My Bookings Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve your bookings."
        });
    }
};


// CANCEL CUSTOMER BOOKING
// PATCH /api/bookings/:id/cancel
// ACCESS: Customer
const cancelMyBooking = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID."
            });
        }

        const booking = await Booking.findOneAndUpdate(
            {
                _id: id,
                customer: req.user._id,
                status: { $in: ["pending", "accepted"] }
            },
            {
                $set: { status: "cancelled" }
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        )
            .populate("provider", "fullName phone email")
            .populate("category", "name");

        // Check whether the booking was found and cancelled
        if (!booking) {
            return res.status(400).json({
                success: false,
                message: "Booking cannot be found or is no longer cancellable."
            });
        }

        // Notify provider about booking cancellation
        await createNotification({
            recipient: booking.provider._id,
            sender: req.user._id,
            booking: booking._id,
            title: "Booking Cancelled",
            message: `${req.user.fullName} has cancelled the service request: ${booking.serviceTitle}.`,
            type: "booking_cancelled"
        });

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully.",
            booking
        });

    } catch (error) {
        console.error("Cancel Booking Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to cancel booking."
        });
    }
};


// GET PROVIDER BOOKINGS
// GET /api/bookings/provider
// ACCESS: Service Provider

const getProviderBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({
            provider: req.user._id
        })
            .populate("customer", "fullName email phone")
            .populate("category", "name slug")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });

    } catch (error) {
        console.error("Get Provider Bookings Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve bookings."
        });
    }
};


// ============================================
// PROVIDER ACCEPT / REJECT BOOKING
// PATCH /api/bookings/:id/respond
// ACCESS: Service Provider
// ============================================

const respondToBooking = async (req, res) => {
    try {
        const { status, providerResponse } = req.body;
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID."
            });
        }

        if (!["accepted", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be accepted or rejected."
            });
        }

        const booking = await Booking.findOne({
            _id: id,
            provider: req.user._id
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found."
            });
        }

        if (booking.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "This booking has already been processed."
            });
        }

        if (
            providerResponse !== undefined &&
            (
                typeof providerResponse !== "string" ||
                providerResponse.trim().length > 500
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid provider response."
            });
        }

        booking.status = status;
        booking.providerResponse = providerResponse?.trim() || "";

        await booking.save();

        const updatedBooking = await Booking.findById(booking._id)
            .populate("customer", "fullName email phone")
            .populate("provider", "fullName email phone")
            .populate("category", "name slug");

        // Notify customer about provider's decision
        await createNotification({
            recipient: booking.customer,
            sender: req.user._id,
            booking: booking._id,
            title: status === "accepted"
                ? "Booking Accepted!"
                : "Booking Rejected",
            message: status === "accepted"
                ? `${req.user.fullName} has accepted your service request: ${booking.serviceTitle}.`
                : `${req.user.fullName} has rejected your service request: ${booking.serviceTitle}.`,
            type: status === "accepted"
                ? "booking_accepted"
                : "booking_rejected"
        });

        // Send booking response email to customer
        await sendEmail({
            to: updatedBooking.customer.email,

            subject: status === "accepted"
                ? "Your Booking Has Been Accepted - FixMate Lanka"
                : "Booking Update - FixMate Lanka",

            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; border: 1px solid #eee; border-radius: 10px;">

                    <h2 style="color: #A65324;">
                        FixMate Lanka
                    </h2>

                    <h3>
                        ${status === "accepted"
                    ? "Your Booking Has Been Accepted!"
                    : "Your Booking Request Has Been Rejected"}
                    </h3>

                    <p>Hello ${updatedBooking.customer.fullName},</p>

                    <p>
                        Your service request has been
                        <strong>${status.toUpperCase()}</strong>
                        by ${updatedBooking.provider.fullName}.
                    </p>

                    <hr>

                    <h3>Booking Details</h3>

                    <p><strong>Service:</strong> ${updatedBooking.serviceTitle}</p>

                    <p><strong>Category:</strong> ${updatedBooking.category.name}</p>

                    <p><strong>Provider:</strong> ${updatedBooking.provider.fullName}</p>

                    <p><strong>Preferred Date:</strong> ${new Date(updatedBooking.preferredDate).toLocaleDateString("en-GB")}</p>

                    <p><strong>Preferred Time:</strong> ${updatedBooking.preferredTime}</p>

                    <p>
                        <strong>Provider Response:</strong>
                        ${updatedBooking.providerResponse || "No additional message."}
                    </p>

                    <hr>

                    <p>
                        ${status === "accepted"
                    ? "Please log in to your FixMate Lanka account to view your booking details."
                    : "You can explore other verified service providers on FixMate Lanka."}
                    </p>

                    <p style="color: #777;">
                        Your Trusted Local Experts, Just a Click Away!
                    </p>

                </div>
            `
        });

        return res.status(200).json({
            success: true,
            message: `Booking ${status} successfully.`,
            booking: updatedBooking
        });

    } catch (error) {
        console.error("Respond to Booking Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to update booking."
        });
    }
};


// ============================================
// UPDATE BOOKING PROGRESS
// PATCH /api/bookings/:id/progress
// ACCESS: Service Provider
// ============================================

const updateBookingProgress = async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID."
            });
        }

        if (!["in_progress", "completed"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking progress status."
            });
        }

        // Only allow valid status transitions
        const allowedPreviousStatus =
            status === "in_progress" ? "accepted" : "in_progress";

        const booking = await Booking.findOneAndUpdate(
            {
                _id: id,
                provider: req.user._id,
                status: allowedPreviousStatus
            },
            {
                $set: { status }
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        )
            .populate("customer", "fullName email phone")
            .populate("provider", "fullName phone")
            .populate("category", "name");

        if (!booking) {
            return res.status(400).json({
                success: false,
                message: "Booking not found or invalid status transition."
            });
        }


        // Send job progress email to customer
        await sendEmail({
            to: booking.customer.email,

            subject: status === "in_progress"
                ? "Your Service Has Started - FixMate Lanka"
                : "Your Service Has Been Completed - FixMate Lanka",

            html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px; border: 1px solid #eee; border-radius: 10px;">

            <h2 style="color: #A65324;">
                FixMate Lanka
            </h2>

            <h3>
                ${status === "in_progress"
                    ? "Your Service Has Started!"
                    : "Your Service Has Been Completed!"}
            </h3>

            <p>Hello ${booking.customer.fullName},</p>

            <p>
                ${status === "in_progress"
                    ? "Your service provider has started working on your requested service."
                    : "Your requested service has been successfully completed."}
            </p>

            <hr>

            <h3>Booking Details</h3>

            <p><strong>Service:</strong> ${booking.serviceTitle}</p>

            <p><strong>Category:</strong> ${booking.category.name}</p>

            <p><strong>Provider:</strong> ${booking.provider.fullName}</p>

            <p><strong>Status:</strong> ${status.replace("_", " ").toUpperCase()}</p>

            <hr>

            <p>
                Thank you for choosing FixMate Lanka!
            </p>

            <p style="color: #777;">
                Your Trusted Local Experts, Just a Click Away!
            </p>

        </div>
    `
        });


        // Notify customer about job progress
        await createNotification({
            recipient: booking.customer._id,
            sender: req.user._id,
            booking: booking._id,

            title: status === "in_progress"
                ? "Service Started!"
                : "Service Completed!",

            message: status === "in_progress"
                ? `${req.user.fullName} has started your service: ${booking.serviceTitle}.`
                : `${req.user.fullName} has completed your service: ${booking.serviceTitle}.`,

            type: status === "in_progress"
                ? "job_started"
                : "job_completed"
        });

        return res.status(200).json({
            success: true,
            message: `Booking marked as ${status.replace("_", " ")}.`,
            booking
        });

    } catch (error) {
        console.error("Update Booking Progress Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to update booking progress."
        });
    }
};


// EXPORT CONTROLLERS


// ============================================
// GET ALL BOOKINGS (ADMIN)
// GET /api/admin/bookings
// ACCESS: Admin
// ============================================

const getAllBookings = async (req, res) => {
    try {
        const {
            search,
            status,
            dateFrom,
            dateTo,
            page = 1,
            limit = 10
        } = req.query;

        const filter = {};

        // Filter by booking status
        const allowedStatuses = [
            "pending",
            "accepted",
            "rejected",
            "cancelled",
            "in_progress",
            "completed"
        ];

        if (status) {
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid booking status."
                });
            }

            filter.status = status;
        }

        // Search by service title or location
        if (search && search.trim()) {
            const searchRegex = new RegExp(
                search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
                "i"
            );

            filter.$or = [
                { serviceTitle: searchRegex },
                { "serviceLocation.city": searchRegex },
                { "serviceLocation.district": searchRegex }
            ];
        }

        // Filter by preferred date
        if (dateFrom || dateTo) {
            filter.preferredDate = {};

            if (dateFrom) {
                const from = new Date(dateFrom);

                if (Number.isNaN(from.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid start date."
                    });
                }

                filter.preferredDate.$gte = from;
            }

            if (dateTo) {
                const to = new Date(dateTo);

                if (Number.isNaN(to.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid end date."
                    });
                }

                to.setHours(23, 59, 59, 999);
                filter.preferredDate.$lte = to;
            }

            if (
                dateFrom &&
                dateTo &&
                new Date(dateFrom) > new Date(dateTo)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Start date cannot be after end date."
                });
            }
        }

        const currentPage = Math.max(1, parseInt(page, 10) || 1);

        const perPage = Math.min(
            50,
            Math.max(1, parseInt(limit, 10) || 10)
        );

        const [bookings, totalBookings] = await Promise.all([
            Booking.find(filter)
                .populate("customer", "fullName email phone")
                .populate("provider", "fullName email phone")
                .populate("category", "name slug")
                .sort({ createdAt: -1 })
                .skip((currentPage - 1) * perPage)
                .limit(perPage),

            Booking.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: bookings.length,
            totalBookings,
            totalPages: Math.ceil(totalBookings / perPage),
            currentPage,
            bookings
        });

    } catch (error) {
        console.error("Get All Bookings Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve bookings."
        });
    }
};

// GET SINGLE BOOKING DETAILS (ADMIN)
// GET /api/admin/bookings/:id
// ACCESS: Admin

const getBookingDetails = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID."
            });
        }

        const booking = await Booking.findById(id)
            .populate("customer", "fullName email phone accountStatus")
            .populate("provider", "fullName email phone providerVerificationStatus providerProfile averageRating")
            .populate("category", "name slug description");

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found."
            });
        }

        return res.status(200).json({
            success: true,
            booking
        });

    } catch (error) {
        console.error("Get Booking Details Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve booking details."
        });
    }
};


// CANCEL BOOKING (ADMIN)
// PATCH /api/bookings/admin/:id/cancel
// ACCESS: Admin

const adminCancelBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID."
            });
        }

        if (
            reason !== undefined &&
            (
                typeof reason !== "string" ||
                reason.trim().length > 500
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Cancellation reason must not exceed 500 characters."
            });
        }

        const booking = await Booking.findOneAndUpdate(
            {
                _id: id,
                status: {
                    $in: ["pending", "accepted"]
                }
            },
            {
                $set: {
                    status: "cancelled",
                    providerResponse: reason?.trim()
                        ? `Cancelled by Admin: ${reason.trim()}`
                        : "Cancelled by Admin."
                }
            },
            {
                returnDocument: "after",
                runValidators: true
            }
        )
            .populate("customer", "fullName email")
            .populate("provider", "fullName email")
            .populate("category", "name");

        if (!booking) {
            return res.status(400).json({
                success: false,
                message: "Booking not found or cannot be cancelled."
            });
        }

        // Notify customer
        await createNotification({
            recipient: booking.customer._id,
            sender: req.user._id,
            booking: booking._id,
            title: "Booking Cancelled by Admin",
            message: `Your booking for ${booking.serviceTitle} has been cancelled by the administrator.`,
            type: "booking_cancelled"
        });

        // Notify provider
        await createNotification({
            recipient: booking.provider._id,
            sender: req.user._id,
            booking: booking._id,
            title: "Booking Cancelled by Admin",
            message: `The booking for ${booking.serviceTitle} has been cancelled by the administrator.`,
            type: "booking_cancelled"
        });

        // Notify customer by email
        await sendEmail({
            to: booking.customer.email,
            subject: "Booking Cancelled - FixMate Lanka",
            html: `
                <div style="font-family: Arial, sans-serif; padding: 25px;">
                    <h2 style="color: #A65324;">FixMate Lanka</h2>
                    <h3>Your booking has been cancelled.</h3>
                    <p>Hello ${booking.customer.fullName},</p>
                    <p>Your booking for
                        <strong>${booking.serviceTitle}</strong>
                        has been cancelled by the administrator.
                    </p>
                    <p><strong>Reason:</strong>
                        ${reason?.trim() || "No additional reason provided."}
                    </p>
                    <p>Thank you for using FixMate Lanka.</p>
                </div>
            `
        });

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully by admin.",
            booking
        });

    } catch (error) {
        console.error("Admin Cancel Booking Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to cancel booking."
        });
    }
};




module.exports = {
    createBooking,
    getProviderBookings,
    respondToBooking,
    getMyBookings,
    cancelMyBooking,
    updateBookingProgress,
    getAllBookings,
    getBookingDetails,
    adminCancelBooking
};
