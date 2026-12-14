
const mongoose = require("mongoose");
const User = require("../models/User");

// @desc    Get all approved service providers
// @route   GET /api/providers
// @access  Public

const getProviders = async (req, res, next) => {
    try {
        const { search, area, skill } = req.query;

        const filter = {
            role: "provider",
            accountStatus: "active",
            providerVerificationStatus: "approved"
        };

        if (search) {
            filter.$or = [
                { fullName: { $regex: search, $options: "i" } },
                { "providerProfile.bio": { $regex: search, $options: "i" } },
                { "providerProfile.skills": { $regex: search, $options: "i" } }
            ];
        }

        if (area) {
            filter["providerProfile.serviceAreas"] = {
                $regex: area,
                $options: "i"
            };
        }

        if (skill) {
            filter["providerProfile.skills"] = {
                $regex: skill,
                $options: "i"
            };
        }

        const providers = await User.find(filter)
            .select("fullName phone providerProfile providerVerificationStatus createdAt")
            .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            count: providers.length,
            providers
        });

    } catch (error) {
        next(error);
    }
};


// @desc    Get one approved provider profile
// @route   GET /api/providers/:id
// @access  Public

const getProviderById = async (req, res, next) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid provider ID."
            });
        }

        const provider = await User.findOne({
            _id: id,
            role: "provider",
            accountStatus: "active",
            providerVerificationStatus: "approved"
        }).select(
            "fullName phone providerProfile providerVerificationStatus createdAt"
        );

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Approved service provider not found."
            });
        }

        res.status(200).json({
            success: true,
            provider
        });

    } catch (error) {
        next(error);
    }
};


// @desc    Update own provider profile
// @route   PATCH /api/providers/me
// @access  Provider

const updateMyProviderProfile = async (req, res, next) => {
    try {
        const {
            fullName,
            phone,
            bio,
            skills,
            serviceAreas,
            experienceYears
        } = req.body;

        const user = req.user;

        if (fullName !== undefined) {
            if (
                typeof fullName !== "string" ||
                fullName.trim().length < 3
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Full name must contain at least 3 characters."
                });
            }

            user.fullName = fullName.trim();
        }

        if (phone !== undefined) {
            if (typeof phone !== "string" || !phone.trim()) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid phone number."
                });
            }

            user.phone = phone.trim();
        }

        if (bio !== undefined) {
            if (typeof bio !== "string" || bio.length > 500) {
                return res.status(400).json({
                    success: false,
                    message: "Bio must be a maximum of 500 characters."
                });
            }

            user.providerProfile.bio = bio.trim();
        }

        if (skills !== undefined) {
            if (
                !Array.isArray(skills) ||
                !skills.every(item => typeof item === "string" && item.trim())
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Skills must be a valid list of text values."
                });
            }

            user.providerProfile.skills = skills.map(item => item.trim());
        }

        if (serviceAreas !== undefined) {
            if (
                !Array.isArray(serviceAreas) ||
                !serviceAreas.every(item => typeof item === "string" && item.trim())
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Service areas must be a valid list of text values."
                });
            }

            user.providerProfile.serviceAreas = serviceAreas.map(item => item.trim());
        }

        if (experienceYears !== undefined) {
            const years = Number(experienceYears);

            if (!Number.isInteger(years) || years < 0 || years > 60) {
                return res.status(400).json({
                    success: false,
                    message: "Experience must be between 0 and 60 years."
                });
            }

            user.providerProfile.experienceYears = years;
        }

        await user.save();

        res.status(200).json({
            success: true,
            message: "Provider profile updated successfully.",
            provider: {
                id: user._id,
                fullName: user.fullName,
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

module.exports = {
    getProviders,
    getProviderById,
    updateMyProviderProfile
};
