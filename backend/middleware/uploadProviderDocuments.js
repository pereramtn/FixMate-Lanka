
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");

// Store uploaded documents outside the public folder
const uploadDirectory = path.join(
    __dirname,
    "../private_uploads/provider_documents"
);

// Create directory if it does not exist
if (!fs.existsSync(uploadDirectory)) {
    fs.mkdirSync(uploadDirectory, { recursive: true });
}

// Configure private disk storage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDirectory);
    },

    filename: (req, file, cb) => {
        const uniqueName =
            `${Date.now()}-${crypto.randomUUID()}${path.extname(file.originalname).toLowerCase()}`;

        cb(null, uniqueName);
    }
});

// Allowed file types
const allowedMimeTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "application/pdf"
];

const fileFilter = (req, file, cb) => {
    if (!allowedMimeTypes.includes(file.mimetype)) {
        return cb(
            new Error("Only JPG, PNG, WEBP and PDF files are allowed.")
        );
    }

    cb(null, true);
};

// Upload configuration
const uploadProviderDocuments = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024,
        files: 8
    }
}).fields([
    { name: "nicFront", maxCount: 1 },
    { name: "nicBack", maxCount: 1 },
    { name: "profilePhoto", maxCount: 1 },
    { name: "certificates", maxCount: 5 }
]);

module.exports = uploadProviderDocuments;
