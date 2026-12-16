
const mongoose = require("mongoose");
const Review = require("../models/Review");
const Booking = require("../models/Booking");
const User = require("../models/User");


// ============================================
// CREATE CUSTOMER REVIEW
// POST /api/reviews
// ACCESS: Customer
// ============================================

const createReview = async (req, res) => {
    try {
        const { bookingId, rating, comment } = req.body;

        // Validate booking ID
        if (!mongoose.isValidObjectId(bookingId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID."
            });
        }

        // Validate rating
        if (
            !Number.isInteger(Number(rating)) ||
            Number(rating) < 1 ||
            Number(rating) > 5
        ) {
            return res.status(400).json({
                success: false,
                message: "Rating must be between 1 and 5."
            });
        }

        // Validate comment
        if (
            comment !== undefined &&
            (typeof comment !== "string" ||
                comment.trim().length > 1000)
        ) {
            return res.status(400).json({
                success: false,
                message: "Review comment cannot exceed 1000 characters."
            });
        }

        // Find completed booking belonging to this customer
        const booking = await Booking.findOne({
            _id: bookingId,
            customer: req.user._id,
            status: "completed"
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Completed booking not found. Only completed bookings can be reviewed."
            });
        }

        // Prevent duplicate reviews
        const existingReview = await Review.findOne({
            booking: booking._id
        });

        if (existingReview) {
            return res.status(400).json({
                success: false,
                message: "You have already reviewed this booking."
            });
        }

        // Create review
        const review = await Review.create({
            customer: req.user._id,
            provider: booking.provider,
            booking: booking._id,
            rating: Number(rating),
            comment: comment?.trim() || ""
        });

        // Automatically calculate provider rating
        const ratingStats = await Review.aggregate([
            {
                $match: {
                    provider: booking.provider
                }
            },
            {
                $group: {
                    _id: "$provider",
                    averageRating: {
                        $avg: "$rating"
                    },
                    totalReviews: {
                        $sum: 1
                    }
                }
            }
        ]);

        // Update provider rating information
        if (ratingStats.length > 0) {
            await User.findByIdAndUpdate(
                booking.provider,
                {
                    $set: {
                        averageRating: Number(
                            ratingStats[0].averageRating.toFixed(1)
                        ),
                        totalReviews: ratingStats[0].totalReviews
                    }
                }
            );
        }

        // Populate review details
        const populatedReview = await Review.findById(review._id)
            .populate("customer", "fullName")
            .populate("provider", "fullName")
            .populate("booking", "serviceTitle");

        return res.status(201).json({
            success: true,
            message: "Review submitted successfully.",
            review: populatedReview
        });

    } catch (error) {
        // Handle duplicate booking review
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "You have already reviewed this booking."
            });
        }

        console.error("Create Review Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to submit review."
        });
    }
};


// ============================================
// GET PROVIDER REVIEWS
// GET /api/reviews/provider/:providerId
// ACCESS: Public
// ============================================

const getProviderReviews = async (req, res) => {
    try {
        const { providerId } = req.params;

        // Validate provider ID
        if (!mongoose.isValidObjectId(providerId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid provider ID."
            });
        }

        // Find verified provider
        const provider = await User.findOne({
            _id: providerId,
            role: "provider",
            accountStatus: "active",
            providerVerificationStatus: "approved"
        });

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Verified service provider not found."
            });
        }

        // Get provider reviews
        const reviews = await Review.find({
            provider: providerId
        })
            .populate("customer", "fullName")
            .populate("booking", "serviceTitle")
            .sort({ createdAt: -1 });

        // Calculate average rating
        const totalReviews = reviews.length;

        const averageRating = totalReviews
            ? Number(
                (
                    reviews.reduce(
                        (total, review) => total + review.rating,
                        0
                    ) / totalReviews
                ).toFixed(1)
            )
            : 0;

        return res.status(200).json({
            success: true,
            provider: {
                id: provider._id,
                fullName: provider.fullName,
                averageRating,
                totalReviews
            },
            reviews
        });

    } catch (error) {
        console.error("Get Provider Reviews Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve provider reviews."
        });
    }
};


// ============================================
// GET CUSTOMER'S REVIEWS
// GET /api/reviews/my-reviews
// ACCESS: Customer
// ============================================

const getMyReviews = async (req, res) => {
    try {
        const reviews = await Review.find({
            customer: req.user._id
        })
            .populate("provider", "fullName")
            .populate("booking", "serviceTitle")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: reviews.length,
            reviews
        });

    } catch (error) {
        console.error("Get My Reviews Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve your reviews."
        });
    }
};


// ============================================
// EXPORT CONTROLLERS
// ============================================

module.exports = {
    createReview,
    getProviderReviews,
    getMyReviews
};
