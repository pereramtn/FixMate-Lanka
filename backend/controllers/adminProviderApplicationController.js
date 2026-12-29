
const ProviderApplication = require("../models/ProviderApplication");
const User = require("../models/User");

// @desc    Get provider applications
// @route   GET /api/admin/provider-applications
// @access  Admin only

const getProviderApplications = async (req, res, next) => {
    try {
        const { status = "pending" } = req.query;

        const allowedStatuses = ["pending", "approved", "rejected"];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application status."
            });
        }

        const applications = await ProviderApplication.find({ status })
            .select("-nicNumber -documents.nicFront -documents.nicBack -documents.certificates")
            .populate("provider", "fullName email phone")
            .populate("reviewedBy", "fullName email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: applications.length,
            applications
        });

    } catch (error) {
        next(error);
    }
};


// @desc    Approve or reject provider application
// @route   PATCH /api/admin/provider-applications/:id/review
// @access  Admin only

const reviewProviderApplication = async (req, res, next) => {
    try {
        const { status, rejectionReason } = req.body;

        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be approved or rejected."
            });
        }

        if (
            status === "rejected" &&
            (!rejectionReason || !rejectionReason.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a reason for rejection."
            });
        }

        const application = await ProviderApplication.findById(req.params.id);

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Provider application not found."
            });
        }

        if (application.status !== "pending") {
            return res.status(409).json({
                success: false,
                message: "This application has already been reviewed."
            });
        }

        const provider = await User.findById(application.provider);

        if (!provider || provider.role !== "provider") {
            return res.status(404).json({
                success: false,
                message: "Provider account not found."
            });
        }

        // Update application review details
        application.status = status;
        application.rejectionReason =
            status === "rejected" ? rejectionReason.trim() : "";

        application.reviewedBy = req.user.id;
        application.reviewedAt = new Date();

        await application.save();

        // Update provider account verification status
        provider.providerVerificationStatus = status;

        await provider.save();

        return res.status(200).json({
            success: true,
            message:
                status === "approved"
                    ? "Provider application approved successfully."
                    : "Provider application rejected successfully.",
            application: {
                id: application._id,
                status: application.status,
                rejectionReason: application.rejectionReason,
                reviewedAt: application.reviewedAt
            }
        });

    } catch (error) {
        next(error);
    }
};


module.exports = {
    getProviderApplications,
    reviewProviderApplication
};
