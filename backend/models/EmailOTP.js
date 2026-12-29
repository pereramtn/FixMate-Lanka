
const mongoose = require("mongoose");

const emailOTPSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
            index: true
        },

        otpHash: {
            type: String,
            required: true
        },

        purpose: {
            type: String,
            enum: ["registration"],
            default: "registration",
            required: true
        },

        expiresAt: {
            type: Date,
            required: true
        },

        attempts: {
            type: Number,
            default: 0
        },

        lastSentAt: {
            type: Date,
            default: Date.now
        }
    },
    {
        timestamps: true
    }
);

// Automatically delete expired OTP records
emailOTPSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

// One active OTP record per email and purpose
emailOTPSchema.index(
    { email: 1, purpose: 1 },
    { unique: true }
);

module.exports = mongoose.model("EmailOTP", emailOTPSchema);
