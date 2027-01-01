
const fs = require("fs");
const path = require("path");

const ProviderApplication = require(
    "../models/ProviderApplication"
);

const uploadDirectory = path.join(
    __dirname,
    "../private_uploads/provider_documents"
);

// @desc    View provider application document
// @route   GET /api/admin/provider-applications/:id/documents/:documentType
// @access  Admin only

const getProviderApplicationDocument = async (req, res, next) => {
    try {
        const { id, documentType } = req.params;

        const allowedDocumentTypes = [
            "nicFront",
            "nicBack",
            "certificates"
        ];

        if (!allowedDocumentTypes.includes(documentType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid document type."
            });
        }

        // Find application and retrieve private document fields
        const application = await ProviderApplication.findById(id)
            .select(
                "+documents.nicFront " +
                "+documents.nicBack " +
                "+documents.certificates"
            );

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Provider application not found."
            });
        }

        const documentValue = application.documents?.[documentType];

        // Certificates are stored as an array
        let filename;

        if (documentType === "certificates") {
            const index = Number(req.query.index);

            if (
                !Number.isInteger(index) ||
                index < 0 ||
                index >= (documentValue || []).length
            ) {
                return res.status(404).json({
                    success: false,
                    message: "Certificate not found."
                });
            }

            filename = documentValue[index];
        } else {
            filename = documentValue;
        }

        if (
            !filename ||
            typeof filename !== "string" ||
            path.basename(filename) !== filename
        ) {
            return res.status(404).json({
                success: false,
                message: "Document not found."
            });
        }

        const extension = path.extname(filename).toLowerCase();

        const allowedExtensions = [
            ".jpg",
            ".jpeg",
            ".png",
            ".webp",
            ".pdf"
        ];

        if (!allowedExtensions.includes(extension)) {
            return res.status(400).json({
                success: false,
                message: "Unsupported document format."
            });
        }

        const filePath = path.join(uploadDirectory, filename);

        try {
            await fs.promises.access(filePath);
        } catch {
            return res.status(404).json({
                success: false,
                message: "Document file not found."
            });
        }

        const contentTypes = {
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
            ".png": "image/png",
            ".webp": "image/webp",
            ".pdf": "application/pdf"
        };

        res.set({
            "Content-Type": contentTypes[extension],
            "Content-Disposition": "inline",
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff"
        });

        return res.sendFile(filePath);

    } catch (error) {
        next(error);
    }
};

module.exports = {
    getProviderApplicationDocument
};
