
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: [true, "Full name is required"],
            trim: true,
            minlength: 3,
            maxlength: 100
        },

        email: {
            type: String,
            required: [true, "Email is required"],
            unique: true,
            lowercase: true,
            trim: true
        },

        phone: {
            type: String,
            required: [true, "Phone number is required"],
            trim: true
        },

        password: {
            type: String,
            required: [true, "Password is required"],
            minlength: 8,
            select: false
        },

        role: {
            type: String,
            enum: ["customer", "provider", "admin"],
            default: "customer"
        },

        accountStatus: {
            type: String,
            enum: ["pending", "active", "suspended"],
            default: "active"
        },

        isEmailVerified: {
            type: Boolean,
            default: false
        },

        providerVerificationStatus: {
            type: String,
            enum: ["not_applicable", "pending", "approved", "rejected"],
            default: "not_applicable"
        },

        // Provider Rating Information
        averageRating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5
        },

        totalReviews: {
            type: Number,
            default: 0,
            min: 0
        },

        providerProfile: {
            bio: {
                type: String,
                trim: true,
                maxlength: 500,
                default: ""
            },

            profilePhoto: {
                type: String,
                default: ""
            },

            skills: {
                type: [String],
                default: []
            },

            serviceAreas: {
                type: [String],
                default: []
            },

            experienceYears: {
                type: Number,
                min: 0,
                default: 0
            }
        }
    },
    {
        timestamps: true
    }
);


// Hash password before saving
userSchema.pre("save", async function () {
    if (!this.isModified("password")) {
        return;
    }

    // Skip hashing if password is already hashed
    if (this.$locals.passwordAlreadyHashed) {
        this.$locals.passwordAlreadyHashed = false;
        return;
    }

    this.password = await bcrypt.hash(this.password, 12);
});


// Compare entered password with hashed password
userSchema.methods.comparePassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};


const User = mongoose.model("User", userSchema);

module.exports = User;
