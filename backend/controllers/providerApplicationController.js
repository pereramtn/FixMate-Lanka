
const ProviderApplication = require("../models/ProviderApplication");
const User = require("../models/User");

// @desc    Submit or resubmit provider application
// @route   POST /api/provider-applications
// @access  Provider only

const submitProviderApplication = async (req, res, next) => {
    try {
        const {
            nicNumber,
            additionalPhone,
            residentialAddress,
            city,
            district,
            qualifications,
            skills,
            experienceYears,
            workingAreas,
            description
        } = req.body;

        const providerId = req.user.id;

        // Check required uploaded documents
        if (
            !req.files ||
            !req.files.nicFront ||
            !req.files.nicBack ||
            !req.files.profilePhoto
        ) {
            return res.status(400).json({
                success: false,
                message: "NIC front, NIC back and profile photo are required."
            });
        }

        // Parse JSON array fields
        let parsedSkills;
        let parsedWorkingAreas;

        try {
            parsedSkills = JSON.parse(skills);
            parsedWorkingAreas = JSON.parse(workingAreas);
        } catch {
            return res.status(400).json({
                success: false,
                message: "Skills and working areas must be valid arrays."
            });
        }

        if (
            !Array.isArray(parsedSkills) ||
            parsedSkills.length === 0 ||
            !Array.isArray(parsedWorkingAreas) ||
            parsedWorkingAreas.length === 0
        ) {
            return res.status(400).json({
                success: false,
                message: "At least one skill and working area are required."
            });
        }

        const years = Number(experienceYears);

        if (!Number.isInteger(years) || years < 0 || years > 10) {
            return res.status(400).json({
                success: false,
                message: "Experience must be between 0 and 10 years."
            });
        }

        const normalizedNIC = String(nicNumber || "")
            .trim()
            .toUpperCase();

        if (
            !/^[0-9]{9}[VX]$/.test(normalizedNIC) &&
            !/^[0-9]{12}$/.test(normalizedNIC)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid NIC number."
            });
        }

        // Store uploaded filenames
        const profilePhotoFilename =
            req.files.profilePhoto[0].filename;

        const applicationData = {
            provider: providerId,
            nicNumber: normalizedNIC,
            additionalPhone: additionalPhone || "",
            residentialAddress,
            city,
            district,
            qualifications,
            skills: parsedSkills,
            experienceYears: years,
            workingAreas: parsedWorkingAreas,
            description,

            documents: {
                nicFront: req.files.nicFront[0].filename,
                nicBack: req.files.nicBack[0].filename,
                profilePhoto: profilePhotoFilename,
                certificates: req.files.certificates
                    ? req.files.certificates.map(file => file.filename)
                    : []
            },

            status: "pending",
            rejectionReason: "",
            reviewedBy: null,
            reviewedAt: null
        };

        // Find existing application
        let application = await ProviderApplication.findOne({
            provider: providerId
        });

        if (application) {
            // Prevent duplicate pending applications
            if (application.status === "pending") {
                return res.status(409).json({
                    success: false,
                    message: "Your application is already pending admin approval."
                });
            }

            // Allow rejected providers to resubmit
            application = await ProviderApplication.findOneAndUpdate(
                {
                    _id: application._id,
                    status: "rejected"
                },
                { $set: applicationData },
                {
                    new: true,
                    runValidators: true
                }
            );

            if (!application) {
                return res.status(409).json({
                    success: false,
                    message: "Unable to resubmit your application."
                });
            }
        } else {
            application = await ProviderApplication.create(applicationData);
        }

        // Update provider account without replacing existing profile fields
        const user = await User.findById(providerId);

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Provider account not found."
            });
        }

        user.providerVerificationStatus = "pending";

        user.providerProfile.bio = description;
        user.providerProfile.skills = parsedSkills;
        user.providerProfile.serviceAreas = parsedWorkingAreas;
        user.providerProfile.experienceYears = years;

        // Save the same photo as the provider's account profile photo
        user.providerProfile.profilePhoto = profilePhotoFilename;

        await user.save();

        return res.status(201).json({
            success: true,
            message: "Application submitted successfully. Please wait for admin approval.",
            application: {
                id: application._id,
                status: application.status,
                submittedAt: application.createdAt
            }
        });

    } catch (error) {
        next(error);
    }
};


// @desc    Get logged-in provider's application status
// @route   GET /api/provider-applications/me
// @access  Provider only

const getMyProviderApplication = async (req, res, next) => {
    try {
        const application = await ProviderApplication.findOne({
            provider: req.user.id
        }).select(
            "status rejectionReason createdAt reviewedAt"
        );

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "No provider application found."
            });
        }

        return res.status(200).json({
            success: true,
            application
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    submitProviderApplication,
    getMyProviderApplication
};
