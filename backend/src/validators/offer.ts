import { body } from "express-validator"

export const createOfferValidator = [
    body("name")
        .exists().withMessage("name is required").bail()
        .isString().withMessage("name must be a string").bail()
        .trim()
        .isLength({ min: 1, max: 255 }).withMessage("name must have between 1 and 255 characters"),
    body("discountPercentage")
        .exists().withMessage("discountPercentage is required").bail()
        .custom((value) => typeof value === "number" && Number.isInteger(value) && value >= 1 && value <= 100)
        .withMessage("discountPercentage must be an integer between 1 and 100"),
]
