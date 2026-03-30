const { Author, Book } = require("../models");
const { logger } = require("../utils/logger");
const {
  createAuthorSchema,
  updateAuthorSchema,
} = require("../validations/authorValidation");
const { AppError } = require("../middleware/errorHandler");
// Import Op for search functionality
const { Op } = require("sequelize");

// Helper function to format pagination response
const getPagination = (page, limit) => {
  const pageNum = parseInt(page) || 1;
  const limitNum = parseInt(limit) || 10;
  const offset = (pageNum - 1) * limitNum;
  return { pageNum, limitNum, offset };
};

const getPagingData = (data, page, limit) => {
  const { count: totalItems, rows: authors } = data;
  const currentPage = page ? +page : 1;
  const totalPages = Math.ceil(totalItems / limit);

  return {
    totalItems,
    totalPages,
    currentPage,
    itemsPerPage: limit,
    authors,
  };
};

// @desc    Create a new author
// @route   POST /api/authors
// @access  Public
exports.createAuthor = async (req, res, next) => {
  try {
    // Validate request body
    const { error, value } = createAuthorSchema.validate(req.body);
    if (error) {
      throw new AppError(error.details[0].message, 400);
    }

    // Check if author with same name already exists
    const existingAuthor = await Author.findOne({
      where: { name: value.name },
    });

    if (existingAuthor) {
      throw new AppError("An author with this name already exists", 400);
    }

    // Create author
    const author = await Author.create({
      name: value.name,
      bio: value.bio,
      birthDate: value.birthDate,
      nationality: value.nationality,
    });

    logger.info(`Author created successfully: ${author.name} (${author.id})`);

    res.status(201).json({
      success: true,
      message: "Author created successfully",
      data: author,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all authors with pagination
// @route   GET /api/authors
// @access  Public
exports.getAllAuthors = async (req, res, next) => {
  try {
    const { page, limit, search } = req.query;
    const { pageNum, limitNum, offset } = getPagination(page, limit);

    // Build where clause for search functionality
    const whereClause = {};
    if (search) {
      whereClause.name = {
        [Op.iLike]: `%${search}%`, // Case-insensitive search
      };
    }

    // Fetch authors with pagination
    const authors = await Author.findAndCountAll({
      where: whereClause,
      limit: limitNum,
      offset: offset,
      order: [["createdAt", "DESC"]],
      attributes: { exclude: ["createdAt", "updatedAt"] }, // Exclude timestamps if not needed
    });

    const response = getPagingData(authors, pageNum, limitNum);

    logger.info(`Fetched ${authors.count} authors`);

    res.status(200).json({
      success: true,
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get author by ID with their books
// @route   GET /api/authors/:id
// @access  Public
exports.getAuthorById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Find author with their books
    const author = await Author.findByPk(id, {
      include: [
        {
          model: Book,
          as: "books",
          attributes: [
            "id",
            "title",
            "isbn",
            "publishedYear",
            "language",
            "coverImageUrl",
          ],
          order: [["publishedYear", "DESC"]],
        },
      ],
    });

    if (!author) {
      throw new AppError("Author not found", 404);
    }

    logger.info(`Author fetched: ${author.name} (${id})`);

    res.status(200).json({
      success: true,
      data: author,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update author details
// @route   PUT /api/authors/:id
// @access  Public
exports.updateAuthor = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate request body
    const { error, value } = updateAuthorSchema.validate(req.body);
    if (error) {
      throw new AppError(error.details[0].message, 400);
    }

    // Find author
    const author = await Author.findByPk(id);
    if (!author) {
      throw new AppError("Author not found", 404);
    }

    // If updating name, check if new name conflicts with existing author
    if (value.name && value.name !== author.name) {
      const existingAuthor = await Author.findOne({
        where: { name: value.name },
      });
      if (existingAuthor) {
        throw new AppError("An author with this name already exists", 400);
      }
    }

    // Update author
    await author.update(value);

    logger.info(`Author updated successfully: ${author.name} (${id})`);

    res.status(200).json({
      success: true,
      message: "Author updated successfully",
      data: author,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete author (soft delete)
// @route   DELETE /api/authors/:id
// @access  Public
exports.deleteAuthor = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { force, reassignTo } = req.query; // Optional query parameters

    // Find author (including soft-deleted ones if we want to check)
    const author = await Author.findByPk(id, {
      paranoid: false, // Allow finding soft-deleted authors
    });

    if (!author) {
      throw new AppError("Author not found", 404);
    }

    // Check if author is already deleted
    if (author.deletedAt) {
      throw new AppError("Author is already deleted", 400);
    }

    // Check if author has books
    const bookCount = await Book.count({
      where: { authorId: id },
    });

    // Option 1: Force delete (hard delete) - only if no books
    if (force === "true") {
      if (bookCount > 0) {
        throw new AppError(
          `Cannot force delete author with ${bookCount} book(s). ` +
            `Use reassignTo parameter to move books to another author, ` +
            `or delete the books first.`,
          400,
        );
      }

      // Hard delete (permanent removal)
      await author.destroy({ force: true });
      logger.info(`Author permanently deleted: ${author.name} (${id})`);

      return res.status(200).json({
        success: true,
        message: "Author permanently deleted successfully",
        data: null,
      });
    }

    // Option 2: Reassign books to another author
    if (reassignTo && bookCount > 0) {
      // Check if target author exists
      const targetAuthor = await Author.findByPk(reassignTo);
      if (!targetAuthor) {
        throw new AppError("Target author for reassignment not found", 404);
      }

      // Reassign all books to target author
      await Book.update({ authorId: reassignTo }, { where: { authorId: id } });

      logger.info(
        `Reassigned ${bookCount} books from ${author.name} to ${targetAuthor.name}`,
      );
    }
    // Option 3: If has books and no reassignTo, return error
    // else if (bookCount > 0) {
    //   throw new AppError(
    //     `Cannot delete author with ${bookCount} book(s). ` +
    //       `Options: \n` +
    //       `1. Use ?reassignTo={authorId} to move books to another author\n` +
    //       `2. Delete the books first\n` +
    //       `3. Use ?force=true to permanently delete (only if no books)`,
    //     400,
    //   );
    // }

    // Soft delete the author
    await author.destroy(); // This sets deletedAt timestamp
    logger.info(`Author soft deleted: ${author.name} (${id})`);

    res.status(200).json({
      success: true,
      message:
        bookCount > 0
          ? `Author soft deleted and ${bookCount} book(s) reassigned successfully`
          : "Author soft deleted successfully",
      data: {
        authorId: id,
        authorName: author.name,
        deletedAt: new Date(),
        reassignedBooks: bookCount > 0 ? bookCount : 0,
      },
    });
  } catch (error) {
    next(error);
  }
};
