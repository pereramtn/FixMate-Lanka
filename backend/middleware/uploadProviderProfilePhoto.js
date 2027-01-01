
const multer = require("multer");

// Store uploaded image temporarily in memory
const storage = multer.memoryStorage();

// Allowed image MIME types
const allowedMimeTypes = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

const fileFilter = (req, file, cb) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
        return cb(
            new Error("Only JPG, PNG and WEBP images are allowed.")
        );
    }

    cb(null, true);
};

// Profile photo upload configuration
const uploadProviderProfilePhoto = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    }
}).single("profilePhoto");

module.exports = uploadProviderProfilePhoto;
