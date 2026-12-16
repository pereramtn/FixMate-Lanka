
const { body, validationResult } = require("express-validator");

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

const validateProviderProfile = [
    body("bio")
        .optional()
        .trim()
        .isLength({ max: 1000 })
        .withMessage("Bio cannot exceed 1000 characters."),

    body("skills")
        .optional()
        .isArray({ max: 20 })
        .withMessage("Skills must be an array with a maximum of 20 items."),

    body("skills.*")
        .optional()
        .isString()
        .trim()
        .notEmpty()
        .withMessage("Each skill must be a non-empty string.")
        .isLength({ max: 100 })
        .withMessage("Each skill cannot exceed 100 characters."),

    body("serviceAreas")
        .optional()
        .isArray({ max: 25 })
        .withMessage("Service areas must be an array with a maximum of 25 items."),

    body("serviceAreas.*")
        .optional()
        .isString()
        .trim()
        .notEmpty()
        .withMessage("Each service area must be a non-empty string.")
        .isLength({ max: 100 })
        .withMessage("Each service area cannot exceed 100 characters."),

    body("experienceYears")
        .optional()
        .isInt({ min: 0, max: 60 })
        .withMessage("Experience must be between 0 and 60 years.")
        .toInt(),

    checkValidation
];

module.exports = { validateProviderProfile };
