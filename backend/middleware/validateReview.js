
const { body, param, validationResult } = require("express-validator");

const checkValidation = (req, res, next) => {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: "Validation failed.",
            errors: errors.array().map((error) => ({
                field: error.path,
                message: error.msg
            }))
        });
    }

    next();
};

// Create review validation
const validateCreateReview = [
    body("booking")
        .notEmpty()
        .withMessage("Booking ID is required.")
        .isMongoId()
        .withMessage("Invalid booking ID."),

    body("rating")
        .notEmpty()
        .withMessage("Rating is required.")
        .isInt({ min: 1, max: 5 })
        .withMessage("Rating must be an integer between 1 and 5.")
        .toInt(),

    body("comment")
        .optional()
        .isString()
        .withMessage("Comment must be a string.")
        .trim()
        .isLength({ max: 1000 })
        .withMessage("Comment cannot exceed 1000 characters."),

    checkValidation
];

// Provider ID validation
const validateProviderReviewId = [
    param("providerId")
        .isMongoId()
        .withMessage("Invalid provider ID."),

    checkValidation
];

module.exports = {
    validateCreateReview,
    validateProviderReviewId
};
