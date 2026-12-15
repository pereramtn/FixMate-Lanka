
const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
    {
        customer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        provider: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: true
        },

        serviceTitle: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000
        },

        serviceLocation: {
            address: {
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
            }
        },

        preferredDate: {
            type: Date,
            required: true
        },

        preferredTime: {
            type: String,
            required: true,
            trim: true
        },

        estimatedBudget: {
            type: Number,
            min: 0,
            default: 0
        },

        agreedPrice: {
            type: Number,
            min: 0,
            default: null
        },

        status: {
            type: String,
            enum: [
                "pending",
                "accepted",
                "rejected",
                "cancelled",
                "in_progress",
                "completed"
            ],
            default: "pending"
        },

        providerResponse: {
            type: String,
            trim: true,
            maxlength: 500,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

const Booking = mongoose.model("Booking", bookingSchema);

module.exports = Booking;
