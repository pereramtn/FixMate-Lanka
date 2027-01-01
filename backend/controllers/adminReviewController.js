
const mongoose = require("mongoose");

const Review = require("../models/Review");
const User = require("../models/User");


// ============================================
// GET ALL REVIEWS
// GET /api/admin/reviews
// ACCESS: Admin
// ============================================

const getAllReviews = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(
            Math.max(parseInt(req.query.limit, 10) || 10, 1),
            100
        );

        const skip = (page - 1) * limit;

        const filter = {};

        // Rating filter
        if (req.query.rating && req.query.rating !== "all") {
            const rating = Number(req.query.rating);

            if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
                return res.status(400).json({
                    success: false,
                    message: "Rating must be between 1 and 5."
                });
            }

            filter.rating = rating;
        }

        // Search customer, provider or review comment
        const search = req.query.search?.trim();

        if (search) {
            const matchingUsers = await User.find({
                role: { $in: ["customer", "provider"] },
                $or: [
                    { fullName: { $regex: search, $options: "i" } },
                    { email: { $regex: search, $options: "i" } }
                ]
            }).select("_id");

            const matchingUserIds = matchingUsers.map(user => user._id);

            const searchConditions = [
                { comment: { $regex: search, $options: "i" } }
            ];

            if (matchingUserIds.length > 0) {
                searchConditions.push(
                    { customer: { $in: matchingUserIds } },
                    { provider: { $in: matchingUserIds } }
                );
            }

            filter.$or = searchConditions;
        }

        const [reviews, totalReviews] = await Promise.all([
            Review.find(filter)
                .populate("customer", "fullName email")
                .populate("provider", "fullName email")
                .populate("booking", "serviceTitle preferredDate")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),

            Review.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            reviews,
            totalReviews,
            totalPages: Math.ceil(totalReviews / limit),
            currentPage: page
        });

    } catch (error) {
        console.error("Get All Reviews Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve reviews."
        });
    }
};


// ============================================
// DELETE REVIEW
// DELETE /api/admin/reviews/:id
// ACCESS: Admin
// ============================================

const deleteReview = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid review ID."
            });
        }

        const review = await Review.findById(id);

        if (!review) {
            return res.status(404).json({
                success: false,
                message: "Review not found."
            });
        }

        const providerId = review.provider;

        await Review.findByIdAndDelete(id);

        // Recalculate provider rating after deletion
        const ratingStats = await Review.aggregate([
            {
                $match: {
                    provider: providerId
                }
            },
            {
                $group: {
                    _id: "$provider",
                    averageRating: { $avg: "$rating" },
                    totalReviews: { $sum: 1 }
                }
            }
        ]);

        const averageRating = ratingStats.length > 0
            ? Number(ratingStats[0].averageRating.toFixed(1))
            : 0;

        const totalReviews = ratingStats.length > 0
            ? ratingStats[0].totalReviews
            : 0;

        await User.findByIdAndUpdate(providerId, {
            $set: {
                averageRating,
                totalReviews
            }
        });

        return res.status(200).json({
            success: true,
            message: "Review deleted successfully.",
            ratingUpdated: {
                averageRating,
                totalReviews
            }
        });

    } catch (error) {
        console.error("Delete Review Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to delete review."
        });
    }
};


// ============================================
// EXPORT CONTROLLERS
// ============================================

module.exports = {
    getAllReviews,
    deleteReview
};
