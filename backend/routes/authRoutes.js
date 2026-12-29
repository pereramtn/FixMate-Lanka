
const express = require("express");
const router = express.Router();

const {
    loginUser,
    getMyProfile
} = require("../controllers/authController");

const {
    registerUser,
    verifyRegistrationOTP,
    resendRegistrationOTP
} = require("../controllers/registrationController");

const {
    protect,
    authorizeRoles
} = require("../middleware/authMiddleware");

const {
    validateRegister,
    validateLogin
} = require("../middleware/validateAuth");

// Public Registration Routes
router.post("/register", validateRegister, registerUser);

router.post(
    "/verify-registration-otp",
    verifyRegistrationOTP
);

router.post(
    "/resend-registration-otp",
    resendRegistrationOTP
);

// Public Login Route
router.post("/login", validateLogin, loginUser);

// Protected Profile Route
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
