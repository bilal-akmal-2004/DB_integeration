const { AppError } = require("./errorHandler");
const { isValidUUID } = require("../utils/helpers");

// Validate author ID parameter
exports.validateAuthorId = (req, res, next) => {
  const { id } = req.params;

  if (!isValidUUID(id)) {
    return next(
      new AppError("Invalid author ID format. Must be a valid UUID.", 400),
    );
  }

  next();
};

// Validate book ID parameter
exports.validateBookId = (req, res, next) => {
  const { id } = req.params;

  if (!isValidUUID(id)) {
    return next(
      new AppError("Invalid book ID format. Must be a valid UUID.", 400),
    );
  }

  next();
};

// Validate category ID parameter
exports.validateCategoryId = (req, res, next) => {
  const { id } = req.params;

  if (!isValidUUID(id)) {
    return next(
      new AppError("Invalid category ID format. Must be a valid UUID.", 400),
    );
  }

  next();
};
