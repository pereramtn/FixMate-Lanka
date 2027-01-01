
const User = require("../models/User");
const generateToken = require("../utils/generateToken");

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

        if (!fullName || !email || !phone || !password) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required fields."
            });
        }

        if (role && !["customer", "provider"].includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid registration role."
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters."
            });
        }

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

        const user = await User.findOne({
            email: email.toLowerCase().trim()
        }).select("+password");

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (user.accountStatus !== "active") {
            return res.status(403).json({
                success: false,
                message: "Your account is not active. Please contact support."
            });
        }

        if (user.role !== "admin" && !user.isEmailVerified) {
            return res.status(403).json({
                success: false,
                message: "Please verify your email address before logging in."
            });
        }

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
                providerVerificationStatus: user.providerVerificationStatus,
                providerProfile: user.providerProfile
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


// @desc    Update logged-in admin profile
// @route   PATCH /api/auth/admin-profile
// @access  Admin only

const updateAdminProfile = async (req, res, next) => {
    try {
        const { fullName, phone } = req.body;

        if (!fullName || !phone) {
            return res.status(400).json({
                success: false,
                message: "Full name and phone number are required."
            });
        }

        const trimmedName = fullName.trim();
        const trimmedPhone = phone.trim();

        if (trimmedName.length < 3 || trimmedName.length > 100) {
            return res.status(400).json({
                success: false,
                message: "Full name must contain 3 to 100 characters."
            });
        }

        if (!/^[0-9+\-\s()]{7,20}$/.test(trimmedPhone)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid phone number."
            });
        }

        const admin = await User.findById(req.user.id);

        if (!admin || admin.role !== "admin") {
            return res.status(404).json({
                success: false,
                message: "Admin account not found."
            });
        }

        admin.fullName = trimmedName;
        admin.phone = trimmedPhone;

        await admin.save();

        return res.status(200).json({
            success: true,
            message: "Admin profile updated successfully!",
            user: {
                id: admin._id,
                fullName: admin.fullName,
                email: admin.email,
                phone: admin.phone,
                role: admin.role,
                accountStatus: admin.accountStatus
            }
        });

    } catch (error) {
        next(error);
    }
};



// @desc    Change authenticated user's account password
// @route   PATCH /api/auth/change-password
// @access  Private - Customer, Provider and Admin

const changePassword = async (req, res, next) => {
    try {
        const {
            currentPassword,
            newPassword,
            confirmPassword
        } = req.body;

        // Required fields
        if (!currentPassword || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Please provide all password fields."
            });
        }

        // Password length
        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "New password must contain at least 8 characters."
            });
        }

        // Password strength
        if (
            !/[A-Z]/.test(newPassword) ||
            !/[a-z]/.test(newPassword) ||
            !/[0-9]/.test(newPassword)
        ) {
            return res.status(400).json({
                success: false,
                message: "Password must contain uppercase, lowercase and a number."
            });
        }

        // Confirm password
        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "New password and confirmation do not match."
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: "New password must be different from current password."
            });
        }

        // Get user with password hash
        const user = await User.findById(req.user.id).select("+password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User account not found."
            });
        }

        // Verify current password
        const isPasswordCorrect = await user.comparePassword(currentPassword);

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Current password is incorrect."
            });
        }

        // Update password
        // User model pre-save hook automatically hashes it.
        user.password = newPassword;

        await user.save();

        return res.status(200).json({
            success: true,
            message: "Password changed successfully."
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    registerUser,
    loginUser,
    getMyProfile,
    changePassword,
    updateAdminProfile
};