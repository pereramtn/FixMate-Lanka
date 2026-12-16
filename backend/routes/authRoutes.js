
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

const {
    validateRegister,
    validateLogin
} = require("../middleware/validateAuth");

// Public Routes
router.post("/register", validateRegister, registerUser);
router.post("/login", validateLogin, loginUser);

// Protected Route
router.get("/me", protect, getMyProfile);

// Customer-only Route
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
