const Joi = require("joi");

// Validation schema for creating a category
const createCategorySchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(50)
    .required()
    .pattern(/^[a-zA-Z\s-]+$/) // Only letters, spaces, and hyphens
    .messages({
      "string.empty": "Category name is required",
      "string.min": "Category name must be at least 2 characters long",
      "string.max": "Category name cannot exceed 50 characters",
      "string.pattern.base":
        "Category name can only contain letters, spaces, and hyphens",
      "any.required": "Category name is required",
    }),

  description: Joi.string().max(500).optional().allow("", null).messages({
    "string.max": "Description cannot exceed 500 characters",
  }),
});

// Validation schema for updating a category (all fields optional)
const updateCategorySchema = Joi.object({
  name: Joi.string()
    .min(2)
    .max(50)
    .pattern(/^[a-zA-Z\s-]+$/)
    .optional()
    .messages({
      "string.min": "Category name must be at least 2 characters long",
      "string.max": "Category name cannot exceed 50 characters",
      "string.pattern.base":
        "Category name can only contain letters, spaces, and hyphens",
    }),

  description: Joi.string().max(500).optional().allow("", null).messages({
    "string.max": "Description cannot exceed 500 characters",
  }),
}).min(1); // At least one field must be provided for update

module.exports = {
  createCategorySchema,
  updateCategorySchema,
};
