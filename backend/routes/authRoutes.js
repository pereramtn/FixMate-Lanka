
const express = require("express");
const router = express.Router();

const { rateLimit } = require("express-rate-limit");

// Controllers
const {
    loginUser,
    getMyProfile,
    changePassword,
    updateAdminProfile
} = require("../controllers/authController");

const {
    registerUser,
    verifyRegistrationOTP,
    resendRegistrationOTP
} = require("../controllers/registrationController");

// Middleware
const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    validateRegister,
    validateLogin
} = require("../middleware/validateAuth");

// ========================================
// AUTH RATE LIMITERS
// ========================================

// Login: Maximum 10 failed attempts per 15 minutes
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: {
        success: false,
        message: "Too many failed login attempts. Please try again after 15 minutes."
    }
});

// Registration: Maximum 5 requests per 15 minutes
const registerLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many registration attempts. Please try again after 15 minutes."
    }
});

// OTP verification: Maximum 10 failed attempts per 15 minutes
const otpVerificationLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skipSuccessfulRequests: true,
    message: {
        success: false,
        message: "Too many OTP verification attempts. Please try again after 15 minutes."
    }
});

// OTP resend: Maximum 5 requests per 15 minutes
const otpResendLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 5,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many OTP resend requests. Please try again after 15 minutes."
    }
});

// ========================================
// REGISTRATION
// ========================================

router.post(
    "/register",
    registerLimiter,
    validateRegister,
    registerUser
);

// ========================================
// EMAIL OTP
// ========================================

router.post(
    "/verify-registration-otp",
    otpVerificationLimiter,
    verifyRegistrationOTP
);

router.post(
    "/resend-registration-otp",
    otpResendLimiter,
    resendRegistrationOTP
);

// ========================================
// LOGIN
// ========================================

router.post(
    "/login",
    loginLimiter,
    validateLogin,
    loginUser
);

// ========================================
// USER PROFILE
// ========================================

router.get(
    "/me",
    protect,
    getMyProfile
);

// ========================================
// CHANGE PASSWORD
// ========================================

router.patch(
    "/change-password",
    protect,
    authorizeRoles("admin", "provider", "customer"),
    changePassword
);

// ========================================
// UPDATE ADMIN PROFILE
// ========================================

router.patch(
    "/admin-profile",
    protect,
    authorizeRoles("admin"),
    updateAdminProfile
);

// ========================================
// ROLE-BASED ROUTES
// ========================================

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
