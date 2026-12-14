
const mongoose = require("mongoose");
const User = require("../models/User");

// @desc    Get all pending service providers
// @route   GET /api/admin/providers/pending
// @access  Admin

const getPendingProviders = async (req, res, next) => {
    try {
        const providers = await User.find({
            role: "provider",
            providerVerificationStatus: "pending"
        }).select("-password");

        return res.status(200).json({
            success: true,
            count: providers.length,
            providers
        });

    } catch (error) {
        next(error);
    }
};


// @desc    Approve or reject a service provider
// @route   PATCH /api/admin/providers/:id/verification
// @access  Admin

const updateProviderVerification = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        // Validate MongoDB ID
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid provider ID."
            });
        }

        // Validate verification status
        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be approved or rejected."
            });
        }

        const provider = await User.findOne({
            _id: id,
            role: "provider"
        });

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Service provider not found."
            });
        }

        if (provider.providerVerificationStatus !== "pending") {
            return res.status(409).json({
                success: false,
                message: "This provider has already been reviewed."
            });
        }

        provider.providerVerificationStatus = status;

        await provider.save();

        return res.status(200).json({
            success: true,
            message: `Provider ${status} successfully.`,
            provider: {
                id: provider._id,
                fullName: provider.fullName,
                email: provider.email,
                providerVerificationStatus: provider.providerVerificationStatus
            }
        });

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getPendingProviders,
    updateProviderVerification
};
