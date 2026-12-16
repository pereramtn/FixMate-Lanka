
const express = require("express");
const router = express.Router();

const {
    createReview,
    getProviderReviews,
    getMyReviews
} = require("../controllers/reviewController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    validateCreateReview,
    validateProviderReviewId
} = require("../middleware/validateReview");

// PUBLIC ROUTE
router.get(
    "/provider/:providerId",
    validateProviderReviewId,
    getProviderReviews
);

// CUSTOMER ROUTES
router.use(protect, authorizeRoles("customer"));

// Create a review
router.post(
    "/",
    validateCreateReview,
    createReview
);

// Get logged-in customer's reviews
router.get("/my-reviews", getMyReviews);

module.exports = router;
