
const express = require("express");
const router = express.Router();

const {
    registerUser,
    loginUser,
    getMyProfile
} = require("../controllers/authController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

// Public Routes
router.post("/register", registerUser);
router.post("/login", loginUser);

// Protected Route
router.get("/me", protect, getMyProfile);

// Example: Customer-only route
router.get(
    "/customer-only",
    protect,
    authorizeRoles("customer"),
    (req, res) => {
        res.status(200).json({
            success: true,
            message: "Customer access granted!"
        });
    }
);

module.exports = router;
