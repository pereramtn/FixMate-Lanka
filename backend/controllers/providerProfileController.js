
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const User = require("../models/User");

// Private profile photo directory
const uploadDirectory = path.join(
    __dirname,
    "../private_uploads/provider_documents"
);

// Detect actual image format using file signature
const detectImageType = (buffer) => {
    // JPEG
    if (
        buffer.length >= 3 &&
        buffer[0] === 0xFF &&
        buffer[1] === 0xD8 &&
        buffer[2] === 0xFF
    ) {
        return "jpg";
    }

    // PNG
    if (
        buffer.length >= 8 &&
        buffer.subarray(0, 8).equals(
            Buffer.from([
                0x89, 0x50, 0x4E, 0x47,
                0x0D, 0x0A, 0x1A, 0x0A
            ])
        )
    ) {
        return "png";
    }

    // WEBP
    if (
        buffer.length >= 12 &&
        buffer.toString("ascii", 0, 4) === "RIFF" &&
        buffer.toString("ascii", 8, 12) === "WEBP"
    ) {
        return "webp";
    }

    return null;
};


// @desc    Update provider profile photo
// @route   PATCH /api/providers/profile-photo
// @access  Provider only

const updateProviderProfilePhoto = async (req, res, next) => {
    let newFilePath = null;

    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a profile photo."
            });
        }

        // Validate actual image format
        const imageType = detectImageType(req.file.buffer);

        if (!imageType) {
            return res.status(400).json({
                success: false,
                message: "Invalid image file. Please upload a valid JPG, PNG or WEBP image."
            });
        }

        // Find provider account
        const user = await User.findOne({
            _id: req.user.id,
            role: "provider"
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Provider account not found."
            });
        }

        // Create private directory if necessary
        await fs.promises.mkdir(uploadDirectory, {
            recursive: true
        });

        // Generate a secure unique filename
        const filename =
            `${Date.now()}-${crypto.randomUUID()}.${imageType}`;

        newFilePath = path.join(uploadDirectory, filename);

        // Save new image
        await fs.promises.writeFile(
            newFilePath,
            req.file.buffer,
            { flag: "wx" }
        );

        // Keep old photo filename
        const oldPhoto = user.providerProfile?.profilePhoto || "";

        // Update only the profile photo field
        user.providerProfile.profilePhoto = filename;

        try {
            await user.save();
        } catch (error) {
            // Remove new file if database update fails
            await fs.promises.unlink(newFilePath).catch(() => {});
            newFilePath = null;
            throw error;
        }

        // Delete previous photo only after successful update
        if (
            oldPhoto &&
            oldPhoto !== filename &&
            path.basename(oldPhoto) === oldPhoto
        ) {
            const oldFilePath = path.join(uploadDirectory, oldPhoto);

            await fs.promises.unlink(oldFilePath).catch((error) => {
                if (error.code !== "ENOENT") {
                    console.error(
                        "Unable to delete previous profile photo:",
                        error.message
                    );
                }
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile photo updated successfully.",
            profilePhoto: filename
        });

    } catch (error) {
        next(error);
    }
};


const getMyProviderProfilePhoto = async (req, res, next) => {
    try {
        const user = await User.findOne({
            _id: req.user.id,
            role: "provider"
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Provider account not found."
            });
        }

        const filename = user.providerProfile?.profilePhoto;

        if (!filename || path.basename(filename) !== filename) {
            return res.status(404).json({
                success: false,
                message: "Profile photo not found."
            });
        }

        const imagePath = path.join(uploadDirectory, filename);

        try {
            await fs.promises.access(imagePath);
        } catch {
            return res.status(404).json({
                success: false,
                message: "Profile photo file not found."
            });
        }

        const extension = path.extname(filename).toLowerCase();

        const contentTypes = {
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
            ".png": "image/png",
            ".webp": "image/webp"
        };

        const contentType = contentTypes[extension];

        if (!contentType) {
            return res.status(400).json({
                success: false,
                message: "Unsupported profile photo format."
            });
        }

        res.set({
            "Content-Type": contentType,
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff"
        });

        return res.sendFile(imagePath);

    } catch (error) {
        next(error);
    }
};



module.exports = {
    updateProviderProfilePhoto,
    getMyProviderProfilePhoto
};