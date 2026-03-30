const Joi = require("joi");

// Validation schema for creating a book
const createBookSchema = Joi.object({
  title: Joi.string().min(1).max(200).required().messages({
    "string.empty": "Book title is required",
    "string.min": "Book title must be at least 1 character long",
    "string.max": "Book title cannot exceed 200 characters",
    "any.required": "Book title is required",
  }),

  description: Joi.string().optional().allow("", null).messages({
    "string.base": "Description must be a string",
  }),

  isbn: Joi.string()
    .pattern(/^(?:\d{10}|\d{13})$/)
    .optional()
    .allow("", null)
    .messages({
      "string.pattern.base":
        "ISBN must be 10 or 13 digits long and contain only numbers",
    }),

  publishedYear: Joi.number()
    .integer()
    .min(1450)
    .max(new Date().getFullYear())
    .optional()
    .allow(null)
    .messages({
      "number.base": "Published year must be a number",
      "number.integer": "Published year must be an integer",
      "number.min": "Published year must be after 1450",
      "number.max": `Published year cannot be after ${new Date().getFullYear()}`,
    }),

  pageCount: Joi.number()
    .integer()
    .min(1)
    .max(10000)
    .optional()
    .allow(null)
    .messages({
      "number.base": "Page count must be a number",
      "number.integer": "Page count must be an integer",
      "number.min": "Page count must be at least 1",
      "number.max": "Page count cannot exceed 10,000 pages",
    }),

  language: Joi.string().min(2).max(50).required().default("English").messages({
    "string.empty": "Language is required",
    "string.min": "Language must be at least 2 characters long",
    "string.max": "Language cannot exceed 50 characters",
    "any.required": "Language is required",
  }),

  authorId: Joi.string().uuid().required().messages({
    "string.guid": "Author ID must be a valid UUID",
    "any.required": "Author ID is required",
  }),

  categoryIds: Joi.array().items(Joi.string().uuid()).optional().messages({
    "array.base": "Category IDs must be an array",
    "string.guid": "Each category ID must be a valid UUID",
  }),
});

// Validation schema for updating a book (all fields optional)
const updateBookSchema = Joi.object({
  title: Joi.string().min(1).max(200).optional().messages({
    "string.min": "Book title must be at least 1 character long",
    "string.max": "Book title cannot exceed 200 characters",
  }),

  description: Joi.string().optional().allow("", null),

  isbn: Joi.string()
    .pattern(/^(?:\d{10}|\d{13})$/)
    .optional()
    .allow("", null)
    .messages({
      "string.pattern.base":
        "ISBN must be 10 or 13 digits long and contain only numbers",
    }),

  publishedYear: Joi.number()
    .integer()
    .min(1450)
    .max(new Date().getFullYear())
    .optional()
    .allow(null)
    .messages({
      "number.min": "Published year must be after 1450",
      "number.max": `Published year cannot be after ${new Date().getFullYear()}`,
    }),

  pageCount: Joi.number().integer().min(1).max(10000).optional().allow(null),

  language: Joi.string().min(2).max(50).optional(),

  authorId: Joi.string().uuid().optional().messages({
    "string.guid": "Author ID must be a valid UUID",
  }),

  categoryIds: Joi.array().items(Joi.string().uuid()).optional(),
}).min(1); // At least one field must be provided for update

module.exports = {
  createBookSchema,
  updateBookSchema,
};
