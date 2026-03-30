const Joi = require("joi");

// Validation schema for creating an author
const createAuthorSchema = Joi.object({
  name: Joi.string().min(2).max(100).required().messages({
    "string.empty": "Author name is required",
    "string.min": "Author name must be at least 2 characters long",
    "string.max": "Author name cannot exceed 100 characters",
    "any.required": "Author name is required",
  }),

  bio: Joi.string().max(1000).optional().allow("", null).messages({
    "string.max": "Bio cannot exceed 1000 characters",
  }),

  birthDate: Joi.date().max("now").optional().allow(null).messages({
    "date.max": "Birth date cannot be in the future",
    "date.base": "Birth date must be a valid date",
  }),

  nationality: Joi.string().max(50).optional().allow("", null).messages({
    "string.max": "Nationality cannot exceed 50 characters",
  }),
});

// Validation schema for updating an author (all fields optional)
const updateAuthorSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional().messages({
    "string.min": "Author name must be at least 2 characters long",
    "string.max": "Author name cannot exceed 100 characters",
  }),

  bio: Joi.string().max(1000).optional().allow("", null).messages({
    "string.max": "Bio cannot exceed 1000 characters",
  }),

  birthDate: Joi.date().max("now").optional().allow(null).messages({
    "date.max": "Birth date cannot be in the future",
    "date.base": "Birth date must be a valid date",
  }),

  nationality: Joi.string().max(50).optional().allow("", null).messages({
    "string.max": "Nationality cannot exceed 50 characters",
  }),
}).min(1); // At least one field must be provided for update

module.exports = {
  createAuthorSchema,
  updateAuthorSchema,
};
