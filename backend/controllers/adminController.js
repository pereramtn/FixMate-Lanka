
const mongoose = require("mongoose");

const User = require("../models/User");
const Booking = require("../models/Booking");
const Review = require("../models/Review");
const Category = require("../models/Category");

// @desc    Get all pending service providers
// @route   GET /api/admin/providers/pending
// @access  Admin

const getPendingProviders = async (req, res, next) => {
    try {
        const providers = await User.find({
            role: "provider",
            providerVerificationStatus: "pending"
        }).select("-password");

        return res.status(200).json({
            success: true,
            count: providers.length,
            providers
        });

    } catch (error) {
        next(error);
    }
};


// @desc    Approve or reject a service provider
// @route   PATCH /api/admin/providers/:id/verification
// @access  Admin

const updateProviderVerification = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid provider ID."
            });
        }

        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be approved or rejected."
            });
        }

        const provider = await User.findOne({
            _id: id,
            role: "provider"
        });

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Service provider not found."
            });
        }

        if (provider.providerVerificationStatus !== "pending") {
            return res.status(409).json({
                success: false,
                message: "This provider has already been reviewed."
            });
        }

        provider.providerVerificationStatus = status;

        await provider.save();

        return res.status(200).json({
            success: true,
            message: `Provider ${status} successfully.`,
            provider: {
                id: provider._id,
                fullName: provider.fullName,
                email: provider.email,
                providerVerificationStatus: provider.providerVerificationStatus
            }
        });

    } catch (error) {
        next(error);
    }
};


// @desc    Get admin dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Admin

const getDashboardStats = async (req, res, next) => {
    try {
        const [
            totalCustomers,
            totalProviders,
            activeUsers,
            suspendedUsers,
            pendingProviders,
            approvedProviders,
            rejectedProviders,
            totalBookings,
            pendingBookings,
            acceptedBookings,
            rejectedBookings,
            inProgressBookings,
            completedBookings,
            cancelledBookings,
            totalCategories,
            totalReviews,
            ratingStats
        ] = await Promise.all([

            User.countDocuments({ role: "customer" }),

            User.countDocuments({ role: "provider" }),

            User.countDocuments({ accountStatus: "active" }),

            User.countDocuments({ accountStatus: "suspended" }),

            User.countDocuments({
                role: "provider",
                providerVerificationStatus: "pending"
            }),

            User.countDocuments({
                role: "provider",
                providerVerificationStatus: "approved"
            }),

            User.countDocuments({
                role: "provider",
                providerVerificationStatus: "rejected"
            }),

            Booking.countDocuments(),

            Booking.countDocuments({ status: "pending" }),

            Booking.countDocuments({ status: "accepted" }),

            Booking.countDocuments({ status: "rejected" }),

            Booking.countDocuments({ status: "in_progress" }),

            Booking.countDocuments({ status: "completed" }),

            Booking.countDocuments({ status: "cancelled" }),

            Category.countDocuments({ isActive: true }),

            Review.countDocuments(),

            Review.aggregate([
                {
                    $group: {
                        _id: null,
                        averageRating: { $avg: "$rating" }
                    }
                }
            ])
        ]);

        const averageRating = ratingStats.length > 0
            ? Number(ratingStats[0].averageRating.toFixed(2))
            : 0;

        return res.status(200).json({
            success: true,
            message: "Dashboard statistics retrieved successfully.",

            statistics: {
                users: {
                    totalCustomers,
                    totalProviders,
                    activeUsers,
                    suspendedUsers
                },

                providers: {
                    pending: pendingProviders,
                    approved: approvedProviders,
                    rejected: rejectedProviders
                },

                bookings: {
                    total: totalBookings,
                    pending: pendingBookings,
                    accepted: acceptedBookings,
                    rejected: rejectedBookings,
                    inProgress: inProgressBookings,
                    completed: completedBookings,
                    cancelled: cancelledBookings
                },

                categories: {
                    total: totalCategories
                },

                reviews: {
                    total: totalReviews,
                    averageRating
                }
            }
        });

    } catch (error) {
        next(error);
    }
};


 
// @desc    Get all users with optional role filter
// @route   GET /api/admin/users
// @access  Admin

const getAllUsers = async (req, res, next) => {
    try {
        const { role, status, page = 1, limit = 10 } = req.query;

        const filter = {
            role: { $in: ["customer", "provider"] }
        };

        if (role) {
            if (!["customer", "provider"].includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid user role."
                });
            }

            filter.role = role;
        }

        if (status) {
            if (!["active", "suspended"].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid account status."
                });
            }

            filter.accountStatus = status;
        }

        const currentPage = Math.max(1, parseInt(page, 10) || 1);
        const perPage = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

        const [users, totalUsers] = await Promise.all([
            User.find(filter)
                .select("-password")
                .sort({ createdAt: -1 })
                .skip((currentPage - 1) * perPage)
                .limit(perPage),

            User.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: users.length,
            totalUsers,
            totalPages: Math.ceil(totalUsers / perPage),
            currentPage,
            users
        });

    } catch (error) {
        next(error);
    }
};


// @desc    Activate or suspend a user account
// @route   PATCH /api/admin/users/:id/status
// @access  Admin

const updateUserStatus = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID."
            });
        }

        if (!["active", "suspended"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be active or suspended."
            });
        }

        const user = await User.findOne({
            _id: id,
            role: { $in: ["customer", "provider"] }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        user.accountStatus = status;
        await user.save();

        return res.status(200).json({
            success: true,
            message: `User account ${status} successfully.`,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                role: user.role,
                accountStatus: user.accountStatus
            }
        });

    } catch (error) {
        next(error);
    }
};




module.exports = {
    getPendingProviders,
    updateProviderVerification,
    getDashboardStats,
    getAllUsers,
    updateUserStatus
};

