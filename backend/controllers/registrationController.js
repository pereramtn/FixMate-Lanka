
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const User = require("../models/User");
const EmailOTP = require("../models/EmailOTP");
const PendingRegistration = require("../models/PendingRegistration");

const {
    hashOTP,
    sendRegistrationOTP
} = require("../utils/emailOTPService");

// Register user and send email OTP
const registerUser = async (req, res, next) => {
    try {
        const {
            fullName,
            email,
            phone,
            password,
            role
        } = req.body;

        const normalizedEmail = email.toLowerCase().trim();
        const userRole = role || "customer";

        // Only customers and providers can register publicly
        if (!["customer", "provider"].includes(userRole)) {
            return res.status(400).json({
                success: false,
                message: "Invalid registration role."
            });
        }

        // Check existing account
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        // Do not replace an existing pending registration
        
// Check existing pending registration
const existingPending = await PendingRegistration.findOne({
    email: normalizedEmail
});

if (existingPending) {

    // Still active - ask user to resend OTP
    if (existingPending.expiresAt > new Date()) {
        return res.status(409).json({
            success: false,
            message: "A registration is already pending. Please request a new OTP."
        });
    }

    // Expired - remove old pending registration and OTP
    await Promise.all([
        PendingRegistration.deleteOne({
            _id: existingPending._id
        }),
        EmailOTP.deleteOne({
            email: normalizedEmail,
            purpose: "registration"
        })
    ]);
}


        // Hash password before temporary storage
        const passwordHash = await bcrypt.hash(password, 12);

        // Save temporary registration
        await PendingRegistration.create({
            fullName,
            email: normalizedEmail,
            phone,
            passwordHash,
            role: userRole,
            expiresAt: new Date(Date.now() + 10 * 60 * 1000)
        });

        // Send OTP
        const otpResult = await sendRegistrationOTP(normalizedEmail);

        if (!otpResult.success) {
            return res.status(502).json({
                success: false,
                message: otpResult.message
            });
        }

        return res.status(200).json({
            success: true,
            message: "Registration details saved. Please check your email for the verification OTP.",
            email: normalizedEmail
        });

    } catch (error) {
        next(error);
    }
};


// Verify registration OTP
const verifyRegistrationOTP = async (req, res, next) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required."
            });
        }

        if (!/^\d{6}$/.test(String(otp))) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid 6-digit OTP."
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const pendingRegistration = await PendingRegistration.findOne({
            email: normalizedEmail
        }).select("+passwordHash");

        if (
            !pendingRegistration ||
            pendingRegistration.expiresAt <= new Date()
        ) {
            return res.status(400).json({
                success: false,
                message: "Registration expired. Please register again."
            });
        }

        const otpRecord = await EmailOTP.findOne({
            email: normalizedEmail,
            purpose: "registration"
        });

        if (!otpRecord || otpRecord.expiresAt <= new Date()) {
            return res.status(400).json({
                success: false,
                message: "OTP expired. Please request a new OTP."
            });
        }

        // Maximum 5 incorrect attempts
        if (otpRecord.attempts >= 5) {
            return res.status(429).json({
                success: false,
                message: "Maximum OTP attempts reached. Please request a new OTP."
            });
        }

        const submittedHash = hashOTP(String(otp));

        const storedBuffer = Buffer.from(otpRecord.otpHash, "hex");
        const submittedBuffer = Buffer.from(submittedHash, "hex");

        const isValid =
            storedBuffer.length === submittedBuffer.length &&
            crypto.timingSafeEqual(storedBuffer, submittedBuffer);

        if (!isValid) {
            otpRecord.attempts += 1;
            await otpRecord.save();

            return res.status(400).json({
                success: false,
                message: `Incorrect OTP. ${5 - otpRecord.attempts} attempts remaining.`
            });
        }

        // Prevent duplicate accounts
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists."
            });
        }

        // Create verified user
        const user = new User({
            fullName: pendingRegistration.fullName,
            email: pendingRegistration.email,
            phone: pendingRegistration.phone,
            password: pendingRegistration.passwordHash,
            role: pendingRegistration.role,
            accountStatus: "active",
            isEmailVerified: true,
            providerVerificationStatus: "not_applicable",
        });

        // Password is already bcrypt-hashed
        user.$locals.passwordAlreadyHashed = true;

        await user.save();

        // Remove temporary registration and OTP
        await Promise.all([
            PendingRegistration.deleteOne({
                _id: pendingRegistration._id
            }),
            EmailOTP.deleteOne({
                _id: otpRecord._id
            })
        ]);

        return res.status(201).json({
            success: true,
            message: "Email verified and registration completed successfully!",
            user: {
                id: user._id,
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                role: user.role,
                isEmailVerified: user.isEmailVerified,
                providerVerificationStatus:
                    user.providerVerificationStatus
            }
        });

    } catch (error) {
        next(error);
    }
};


// Resend registration OTP
const resendRegistrationOTP = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email address is required."
            });
        }

        const normalizedEmail = email.toLowerCase().trim();

        const pendingRegistration = await PendingRegistration.findOne({
            email: normalizedEmail
        });

        if (
            !pendingRegistration ||
            pendingRegistration.expiresAt <= new Date()
        ) {
            return res.status(400).json({
                success: false,
                message: "No active pending registration found. Please register again."
            });
        }

        const otpResult = await sendRegistrationOTP(normalizedEmail);

        if (!otpResult.success) {
            return res.status(429).json({
                success: false,
                message: otpResult.message
            });
        }

        return res.status(200).json({
            success: true,
            message: "A new verification OTP has been sent to your email."
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    registerUser,
    verifyRegistrationOTP,
    resendRegistrationOTP
};
