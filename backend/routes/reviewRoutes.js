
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


// PUBLIC ROUTES

// Get reviews for a specific provider
router.get("/provider/:providerId", getProviderReviews);


// CUSTOMER ROUTES

// All routes below require customer authentication
router.use(protect, authorizeRoles("customer"));

// Create a review
router.post("/", createReview);

// Get logged-in customer's reviews
router.get("/my-reviews", getMyReviews);


module.exports = router;
