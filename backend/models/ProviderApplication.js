
const mongoose = require("mongoose");

const providerApplicationSchema = new mongoose.Schema(
    {
        provider: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            unique: true
        },

        nicNumber: {
            type: String,
            required: true,
            trim: true,
            select: false
        },

        additionalPhone: {
            type: String,
            trim: true,
            default: ""
        },

        residentialAddress: {
            type: String,
            required: true,
            trim: true
        },

        city: {
            type: String,
            required: true,
            trim: true
        },

        district: {
            type: String,
            required: true,
            trim: true
        },

        qualifications: {
            type: String,
            required: true,
            trim: true
        },

        skills: {
            type: [String],
            required: true,
            validate: {
                validator: (value) => value.length > 0,
                message: "At least one skill is required."
            }
        },

        experienceYears: {
            type: Number,
            required: true,
            min: 0,
            max: 10
        },

        workingAreas: {
            type: [String],
            required: true,
            validate: {
                validator: (value) => value.length > 0,
                message: "At least one working area is required."
            }
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500
        },

        documents: {
            nicFront: {
                type: String,
                required: true,
                select: false
            },

            nicBack: {
                type: String,
                required: true,
                select: false
            },

            profilePhoto: {
                type: String,
                required: true
            },

            certificates: {
                type: [String],
                default: [],
                select: false
            }
        },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected"],
            default: "pending"
        },

        rejectionReason: {
            type: String,
            default: "",
            trim: true
        },

        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null
        },

        reviewedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

providerApplicationSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model(
    "ProviderApplication",
    providerApplicationSchema
);
