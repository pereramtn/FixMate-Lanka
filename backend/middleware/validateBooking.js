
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

// Create booking validation
const validateCreateBooking = [
    body("provider")
        .notEmpty()
        .withMessage("Provider ID is required.")
        .isMongoId()
        .withMessage("Invalid provider ID."),

    body("category")
        .notEmpty()
        .withMessage("Category ID is required.")
        .isMongoId()
        .withMessage("Invalid category ID."),

    body("serviceTitle")
        .trim()
        .notEmpty()
        .withMessage("Service title is required.")
        .isLength({ min: 3, max: 150 })
        .withMessage("Service title must be between 3 and 150 characters."),

    body("description")
        .trim()
        .notEmpty()
        .withMessage("Description is required.")
        .isLength({ min: 10, max: 2000 })
        .withMessage("Description must be between 10 and 2000 characters."),

    body("serviceLocation.address")
        .trim()
        .notEmpty()
        .withMessage("Service address is required.")
        .isLength({ max: 250 })
        .withMessage("Address cannot exceed 250 characters."),

    body("serviceLocation.city")
        .trim()
        .notEmpty()
        .withMessage("City is required.")
        .isLength({ max: 100 })
        .withMessage("City cannot exceed 100 characters."),

    body("serviceLocation.district")
        .trim()
        .notEmpty()
        .withMessage("District is required.")
        .isLength({ max: 100 })
        .withMessage("District cannot exceed 100 characters."),

    body("preferredDate")
        .notEmpty()
        .withMessage("Preferred date is required.")
        .isISO8601()
        .withMessage("Please provide a valid date.")
        .toDate(),

    body("preferredTime")
        .trim()
        .notEmpty()
        .withMessage("Preferred time is required.")
        .isLength({ max: 50 })
        .withMessage("Preferred time cannot exceed 50 characters."),

    body("estimatedBudget")
        .optional()
        .isFloat({ min: 0, max: 100000000 })
        .withMessage("Estimated budget must be a valid positive amount.")
        .toFloat(),

    checkValidation
];

// Booking ID validation
const validateBookingId = [
    param("id")
        .isMongoId()
        .withMessage("Invalid booking ID."),

    checkValidation
];


// Admin cancellation validation
const validateAdminCancellation = [
    body("reason")
        .optional({ values: "null" })
        .isString()
        .withMessage("Cancellation reason must be a string.")
        .trim()
        .isLength({ max: 500 })
        .withMessage("Cancellation reason cannot exceed 500 characters."),

    checkValidation
];


module.exports = {
    validateCreateBooking,
    validateBookingId,
    validateAdminCancellation
};
