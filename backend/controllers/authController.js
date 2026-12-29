
const User = require("../models/User");

// @desc    Register Customer or Service Provider
// @route   POST /api/auth/register
// @access  Public

const registerUser = async (req, res, next) => {
    try {
        const {
            fullName,
            email,
            phone,
            password,
            role,
            skills,
            serviceAreas,
            experienceYears
        } = req.body;

        // Required field validation
        if (!fullName || !email || !phone || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields."
            });
        }

        // Prevent public admin registration
        if (role && !["customer", "provider"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid registration role."
            });
        }

        // Validate password length
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

        // Check existing email
        const existingUser = await User.findOne({
            email: email.toLowerCase().trim()
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        const userRole = role || "customer";

        // Create new user
        const user = await User.create({
            fullName,
            email,
            phone,
            password,
            role: userRole,

            providerVerificationStatus:
                userRole === "provider" ? "pending" : "not_applicable",

            providerProfile: userRole === "provider"
                ? {
                    skills: Array.isArray(skills) ? skills : [],
                    serviceAreas: Array.isArray(serviceAreas) ? serviceAreas : [],
                    experienceYears: Number(experienceYears) || 0
                }
                : undefined
        });

        return res.status(201).json({
            success: true,
            message: "Registration successful!",
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                role: user.role,
                providerVerificationStatus: user.providerVerificationStatus
            }
        });

    } catch (error) {
        next(error);
    }
};

// @desc    Login Customer, Service Provider or Admin
// @route   POST /api/auth/login
// @access  Public

const loginUser = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide email and password."
            });
        }

        // Find user and include password for comparison
        const user = await User.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        // Check account status
        if (user.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your account is not active. Please contact support."
            });
        }

        // Check email verification
        // Existing admin accounts are exempt from public email verification.
        if (user.role !== "admin" && !user.isEmailVerified) {
            return res.status(403).json({
                success: false,
                message: "Please verify your email address before logging in."
            });
        }

        // Generate JWT
        const generateToken = require("../utils/generateToken");

        const token = generateToken(user._id, user.role);

        return res.status(200).json({
            success: true,
            message: "Login successful!",
            token,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                role: user.role,
                providerVerificationStatus: user.providerVerificationStatus
            }
        });

    } catch (error) {
        next(error);
    }
};


// @desc    Get logged-in user's profile
// @route   GET /api/auth/me
// @access  Private

const getMyProfile = async (req, res, next) => {
    try {
        const user = req.user;

        return res.status(200).json({
            success: true,
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                role: user.role,
                accountStatus: user.accountStatus,
                isEmailVerified: user.isEmailVerified,
                providerVerificationStatus: user.providerVerificationStatus,
                providerProfile: user.providerProfile
            }
        });

    } catch (error) {
        next(error);
    }
};



module.exports = {
    registerUser,
    loginUser,
    getMyProfile
};
