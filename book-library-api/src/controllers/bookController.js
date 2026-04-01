const { Book, Author, Category, sequelize } = require("../models");
const { logger } = require("../utils/logger");
const {
  createBookSchema,
  updateBookSchema,
} = require("../validations/bookValidation");
// Add these imports at the top of the file
const {
  uploadBookCover,
  deleteBookCover,
  updateBookCover,
} = require("../services/bookCoverService");
const { handleMulterError } = require("../middleware/uploadMiddleware");

const { AppError } = require("../middleware/errorHandler");
const { Op } = require("sequelize");

// Helper function for pagination
const getPagination = (page, limit) => {
  const pageNum = parseInt(page) || 1;
  const limitNum = parseInt(limit) || 10;
  const offset = (pageNum - 1) * limitNum;
  return { pageNum, limitNum, offset };
};

const getPagingData = (data, page, limit) => {
  const { count: totalItems, rows: books } = data;
  const currentPage = page ? +page : 1;
  const totalPages = Math.ceil(totalItems / limit);

  return {
    totalItems,
    totalPages,
    currentPage,
    itemsPerPage: limit,
    books,
  };
};

// @desc    Create a new book
// @route   POST /api/books
// @access  Public
exports.createBook = async (req, res, next) => {
  const transaction = await sequelize.transaction();

  try {
    // Validate request body
    const { error, value } = createBookSchema.validate(req.body);
    if (error) {
      throw new AppError(error.details[0].message, 400);
    }

    // Check if author exists
    const author = await Author.findByPk(value.authorId);
    if (!author) {
      throw new AppError("Author not found", 404);
    }

    // Check if ISBN is unique (if provided)
    if (value.isbn) {
      const existingBook = await Book.findOne({
        where: { isbn: value.isbn },
      });
      if (existingBook) {
        throw new AppError("A book with this ISBN already exists", 409);
      }
    }

    // Create book
    const book = await Book.create(
      {
        title: value.title.trim(),
        description: value.description ? value.description.trim() : null,
        isbn: value.isbn,
        publishedYear: value.publishedYear,
        pageCount: value.pageCount,
        language: value.language,
        authorId: value.authorId,
      },
      { transaction },
    );

    // Handle categories if provided
    if (value.categoryIds && value.categoryIds.length > 0) {
      // Verify all categories exist
      const categories = await Category.findAll({
        where: {
          id: { [Op.in]: value.categoryIds },
        },
        transaction,
      });

      if (categories.length !== value.categoryIds.length) {
        throw new AppError("One or more categories not found", 404);
      }

      // Associate categories with book
      await book.setCategories(categories, { transaction });
    }

    await transaction.commit();

    // Fetch the complete book with associations
    const createdBook = await Book.findByPk(book.id, {
      include: [
        { model: Author, as: "author", attributes: ["id", "name"] },
        {
          model: Category,
          as: "categories",
          attributes: ["id", "name"],
          through: { attributes: [] },
        },
      ],
    });

    logger.info(`Book created successfully: ${book.title} (${book.id})`);

    res.status(201).json({
      success: true,
      message: "Book created successfully",
      data: createdBook,
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

// @desc    Get all books with filters and pagination
// @route   GET /api/books
// @access  Public
exports.getAllBooks = async (req, res, next) => {
  try {
    const {
      page,
      limit,
      search,
      authorId,
      categoryId,
      publishedYear,
      minYear,
      maxYear,
      language,
      sortBy = "publishedYear",
      sortOrder = "DESC",
    } = req.query;

    const { pageNum, limitNum, offset } = getPagination(page, limit);

    // Build where clause for filters
    const whereClause = {};

    // Search by title or description
    if (search) {
      whereClause[Op.or] = [
        { title: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ];
    }

    // Filter by author
    if (authorId) {
      whereClause.authorId = authorId;
    }

    // Filter by published year (exact)
    if (publishedYear) {
      whereClause.publishedYear = publishedYear;
    }

    // Filter by year range
    if (minYear || maxYear) {
      whereClause.publishedYear = {};
      if (minYear) whereClause.publishedYear[Op.gte] = parseInt(minYear);
      if (maxYear) whereClause.publishedYear[Op.lte] = parseInt(maxYear);
    }

    // Filter by language
    if (language) {
      whereClause.language = { [Op.iLike]: language };
    }

    // Build include for associations
    const include = [
      {
        model: Author,
        as: "author",
        attributes: ["id", "name", "nationality"],
      },
      {
        model: Category,
        as: "categories",
        attributes: ["id", "name"],
        through: { attributes: [] },
      },
    ];

    // If filtering by category, add condition to include
    if (categoryId) {
      include[1].where = { id: categoryId };
      include[1].required = true; // INNER JOIN to filter by category
    }

    // Determine sort order
    let order = [];
    if (sortBy === "title") {
      order = [["title", sortOrder]];
    } else if (sortBy === "publishedYear") {
      order = [["publishedYear", sortOrder]];
    } else if (sortBy === "pageCount") {
      order = [["pageCount", sortOrder]];
    } else if (sortBy === "createdAt") {
      order = [["createdAt", sortOrder]];
    } else {
      order = [["publishedYear", "DESC"]];
    }

    // Fetch books with pagination
    const books = await Book.findAndCountAll({
      where: whereClause,
      limit: limitNum,
      offset: offset,
      order: order,
      include: include,
      distinct: true, // Important for correct count when including associations
    });

    const response = getPagingData(books, pageNum, limitNum);

    logger.info(`Fetched ${books.count} books`);

    res.status(200).json({
      success: true,
      data: response,
      filters: {
        authorId: authorId || null,
        categoryId: categoryId || null,
        publishedYear: publishedYear || null,
        yearRange: { min: minYear || null, max: maxYear || null },
        language: language || null,
        search: search || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get book by ID with author and categories
// @route   GET /api/books/:id
// @access  Public
exports.getBookById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const book = await Book.findByPk(id, {
      include: [
        {
          model: Author,
          as: "author",
          attributes: ["id", "name", "bio", "nationality", "birthDate"],
        },
        {
          model: Category,
          as: "categories",
          attributes: ["id", "name", "description"],
          through: { attributes: [] },
        },
      ],
    });

    if (!book) {
      throw new AppError("Book not found", 404);
    }

    logger.info(`Book fetched: ${book.title} (${id})`);

    res.status(200).json({
      success: true,
      data: book,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update book details
// @route   PUT /api/books/:id
// @access  Public
exports.updateBook = async (req, res, next) => {
  const transaction = await sequelize.transaction();

  try {
    const { id } = req.params;

    // Validate request body
    const { error, value } = updateBookSchema.validate(req.body);
    if (error) {
      throw new AppError(error.details[0].message, 400);
    }

    // Find book
    const book = await Book.findByPk(id);
    if (!book) {
      throw new AppError("Book not found", 404);
    }

    // If updating author, check if new author exists
    if (value.authorId && value.authorId !== book.authorId) {
      const author = await Author.findByPk(value.authorId);
      if (!author) {
        throw new AppError("Author not found", 404);
      }
    }

    // If updating ISBN, check if it's unique
    if (value.isbn && value.isbn !== book.isbn) {
      const existingBook = await Book.findOne({
        where: { isbn: value.isbn },
      });
      if (existingBook) {
        throw new AppError("A book with this ISBN already exists", 409);
      }
    }

    // Prepare update data
    const updateData = {};
    if (value.title) updateData.title = value.title.trim();
    if (value.description !== undefined)
      updateData.description = value.description
        ? value.description.trim()
        : null;
    if (value.isbn !== undefined) updateData.isbn = value.isbn;
    if (value.publishedYear !== undefined)
      updateData.publishedYear = value.publishedYear;
    if (value.pageCount !== undefined) updateData.pageCount = value.pageCount;
    if (value.language) updateData.language = value.language;
    if (value.authorId) updateData.authorId = value.authorId;

    // Handle cover image update if a new file is provided
    if (req.file) {
      // Delete old cover
      if (book.coverImageUrl) {
        await deleteBookCover(book.coverImageUrl);
      }

      // Upload new cover
      const uploadResult = await uploadBookCover(req.file, id);
      updateData.coverImageUrl = uploadResult.publicUrl;
    }

    // Update book
    await book.update(updateData, { transaction });

    // Handle categories update if provided
    if (value.categoryIds !== undefined) {
      if (value.categoryIds.length > 0) {
        // Verify all categories exist
        const categories = await Category.findAll({
          where: {
            id: { [Op.in]: value.categoryIds },
          },
          transaction,
        });

        if (categories.length !== value.categoryIds.length) {
          throw new AppError("One or more categories not found", 404);
        }

        // Update categories
        await book.setCategories(categories, { transaction });
      } else {
        // Remove all categories
        await book.setCategories([], { transaction });
      }
    }

    await transaction.commit();

    // Fetch the updated book with associations
    const updatedBook = await Book.findByPk(id, {
      include: [
        { model: Author, as: "author", attributes: ["id", "name"] },
        {
          model: Category,
          as: "categories",
          attributes: ["id", "name"],
          through: { attributes: [] },
        },
      ],
    });

    logger.info(`Book updated successfully: ${updatedBook.title} (${id})`);

    res.status(200).json({
      success: true,
      message: "Book updated successfully",
      data: updatedBook,
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

// @desc    Delete book
// @route   DELETE /api/books/:id
// @access  Public
// Update the deleteBook method to handle cover deletion
exports.deleteBook = async (req, res, next) => {
  const transaction = await sequelize.transaction();

  try {
    const { id } = req.params;

    // Find book
    const book = await Book.findByPk(id);
    if (!book) {
      throw new AppError("Book not found", 404);
    }

    // Delete cover image from GCS if exists
    if (book.coverImageUrl) {
      await deleteBookCover(book.coverImageUrl);
      logger.info(`Cover deleted for book: ${book.title} (${id})`);
    }

    // Remove category associations first
    await book.setCategories([], { transaction });

    // Delete book
    await book.destroy({ transaction });

    await transaction.commit();

    logger.info(`Book deleted successfully: ${book.title} (${id})`);

    res.status(200).json({
      success: true,
      message: "Book deleted successfully",
      data: null,
    });
  } catch (error) {
    await transaction.rollback();
    next(error);
  }
};

// @desc    Get books by author
// @route   GET /api/books/author/:authorId
// @access  Public
exports.getBooksByAuthor = async (req, res, next) => {
  try {
    const { authorId } = req.params;
    const { page, limit } = req.query;
    const { pageNum, limitNum, offset } = getPagination(page, limit);

    // Check if author exists
    const author = await Author.findByPk(authorId);
    if (!author) {
      throw new AppError("Author not found", 404);
    }

    const books = await Book.findAndCountAll({
      where: { authorId },
      limit: limitNum,
      offset: offset,
      order: [["publishedYear", "DESC"]],
      include: [
        {
          model: Category,
          as: "categories",
          attributes: ["id", "name"],
          through: { attributes: [] },
        },
      ],
    });

    const response = getPagingData(books, pageNum, limitNum);

    res.status(200).json({
      success: true,
      data: response,
      author: {
        id: author.id,
        name: author.name,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get books by category
// @route   GET /api/books/category/:categoryId
// @access  Public
exports.getBooksByCategory = async (req, res, next) => {
  try {
    const { categoryId } = req.params;
    const { page, limit } = req.query;
    const { pageNum, limitNum, offset } = getPagination(page, limit);

    // Check if category exists
    const category = await Category.findByPk(categoryId);
    if (!category) {
      throw new AppError("Category not found", 404);
    }

    const books = await Book.findAndCountAll({
      include: [
        {
          model: Category,
          as: "categories",
          where: { id: categoryId },
          attributes: [],
          through: { attributes: [] },
        },
        {
          model: Author,
          as: "author",
          attributes: ["id", "name"],
        },
      ],
      limit: limitNum,
      offset: offset,
      order: [["publishedYear", "DESC"]],
      distinct: true,
    });

    const response = getPagingData(books, pageNum, limitNum);

    res.status(200).json({
      success: true,
      data: response,
      category: {
        id: category.id,
        name: category.name,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get book statistics
// @route   GET /api/books/stats
// @access  Public
exports.getBookStats = async (req, res, next) => {
  try {
    const totalBooks = await Book.count();

    const booksByLanguage = await Book.findAll({
      attributes: [
        "language",
        [sequelize.fn("COUNT", sequelize.col("language")), "count"],
      ],
      group: ["language"],
      order: [[sequelize.fn("COUNT", sequelize.col("language")), "DESC"]],
    });

    const booksByYear = await Book.findAll({
      attributes: [
        "publishedYear",
        [sequelize.fn("COUNT", sequelize.col("published_year")), "count"],
      ],
      where: {
        publishedYear: { [Op.not]: null },
      },
      group: ["published_year"],
      order: [["published_year", "DESC"]],
      limit: 10,
    });

    const averagePages = await Book.findOne({
      attributes: [
        [sequelize.fn("AVG", sequelize.col("page_count")), "avgPages"],
      ],
      where: {
        pageCount: { [Op.not]: null },
      },
    });

    res.status(200).json({
      success: true,
      data: {
        totalBooks,
        booksByLanguage,
        booksByYear,
        averagePages: Math.round(averagePages.dataValues.avgPages) || 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Add these new controller methods

// @desc    Upload cover image for a book
// @route   POST /api/books/:id/cover
// @access  Public
exports.uploadBookCover = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if book exists
    const book = await Book.findByPk(id);
    if (!book) {
      throw new AppError("Book not found", 404);
    }

    // Check if file was uploaded
    if (!req.file) {
      throw new AppError(
        "No file uploaded. Please provide a cover image.",
        400,
      );
    }

    // Upload cover to GCS
    const uploadResult = await uploadBookCover(req.file, id);

    // Delete old cover if exists
    if (book.coverImageUrl) {
      await deleteBookCover(book.coverImageUrl);
    }

    // Update book with new cover URL
    await book.update({ coverImageUrl: uploadResult.publicUrl });

    logger.info(`Cover uploaded for book: ${book.title} (${id})`);

    res.status(200).json({
      success: true,
      message: "Book cover uploaded successfully",
      data: {
        coverImageUrl: uploadResult.publicUrl,
        fileName: uploadResult.fileName,
        size: uploadResult.size,
        mimeType: uploadResult.mimeType,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete cover image for a book
// @route   DELETE /api/books/:id/cover
// @access  Public
exports.deleteBookCover = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if book exists
    const book = await Book.findByPk(id);
    if (!book) {
      throw new AppError("Book not found", 404);
    }

    // Check if book has a cover
    if (!book.coverImageUrl) {
      throw new AppError("This book does not have a cover image", 404);
    }

    // Delete cover from GCS
    const deleteResult = await deleteBookCover(book.coverImageUrl);

    if (!deleteResult.success) {
      throw new AppError("Failed to delete cover image from storage", 500);
    }

    // Update book to remove cover URL
    await book.update({ coverImageUrl: null });

    logger.info(`Cover deleted for book: ${book.title} (${id})`);

    res.status(200).json({
      success: true,
      message: "Book cover deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get book cover details
// @route   GET /api/books/:id/cover
// @access  Public
exports.getBookCover = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if book exists
    const book = await Book.findByPk(id, {
      attributes: ["id", "title", "coverImageUrl"],
    });

    if (!book) {
      throw new AppError("Book not found", 404);
    }

    if (!book.coverImageUrl) {
      throw new AppError("This book does not have a cover image", 404);
    }

    res.status(200).json({
      success: true,
      data: {
        bookId: book.id,
        title: book.title,
        coverImageUrl: book.coverImageUrl,
        hasCover: true,
      },
    });
  } catch (error) {
    next(error);
  }
};
