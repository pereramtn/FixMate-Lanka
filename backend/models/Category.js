
const mongoose = require("mongoose");

const categorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: [true, "Category name is required"],
            unique: true,
            trim: true,
            minlength: [2, "Category name must contain at least 2 characters"],
            maxlength: [60, "Category name cannot exceed 60 characters"]
        },

        slug: {
            type: String,
            unique: true,
            lowercase: true,
            trim: true
        },

        description: {
            type: String,
            trim: true,
            maxlength: [300, "Description cannot exceed 300 characters"],
            default: ""
        },

        icon: {
            type: String,
            trim: true,
            default: "fa-tools",
            maxlength: 50
        },

        isActive: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

// Generate URL-friendly slug
categorySchema.pre("validate", function () {
    if (this.isModified("name") || !this.slug) {
        this.slug = this.name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");
    }
});

const Category = mongoose.model("Category", categorySchema);

module.exports = Category;
