const { Category, Book } = require("../models");
const { logger } = require("../utils/logger");
// Note: We need to import sequelize for the stats function
const { sequelize } = require("../utils/dbConnection");
const {
  createCategorySchema,
  updateCategorySchema,
} = require("../validations/categoryValidation");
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
  const { count: totalItems, rows: categories } = data;
  const currentPage = page ? +page : 1;
  const totalPages = Math.ceil(totalItems / limit);

  return {
    totalItems,
    totalPages,
    currentPage,
    itemsPerPage: limit,
    categories,
  };
};

// @desc    Create a new category
// @route   POST /api/categories
// @access  Public
exports.createCategory = async (req, res, next) => {
  try {
    // Validate request body
    const { error, value } = createCategorySchema.validate(req.body);
    if (error) {
      throw new AppError(error.details[0].message, 400);
    }

    // Check if category with same name already exists (case-insensitive)
    const existingCategory = await Category.findOne({
      where: {
        name: {
          [Op.iLike]: value.name, // Case-insensitive check
        },
      },
    });

    if (existingCategory) {
      throw new AppError("A category with this name already exists", 409);
    }

    // Create category
    const category = await Category.create({
      name: value.name.trim(),
      description: value.description ? value.description.trim() : null,
    });

    logger.info(
      `Category created successfully: ${category.name} (${category.id})`,
    );

    res.status(201).json({
      success: true,
      message: "Category created successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all categories with pagination and optional book count
// @route   GET /api/categories
// @access  Public
exports.getAllCategories = async (req, res, next) => {
  try {
    const { page, limit, search, includeBooks } = req.query;
    const { pageNum, limitNum, offset } = getPagination(page, limit);

    // Build where clause for search functionality
    const whereClause = {};
    if (search) {
      whereClause[Op.or] = [
        { name: { [Op.iLike]: `%${search}%` } },
        { description: { [Op.iLike]: `%${search}%` } },
      ];
    }

    // Determine if we need to include books
    const include =
      includeBooks === "true"
        ? [
            {
              model: Book,
              as: "books",
              attributes: ["id", "title", "isbn", "publishedYear"],
              through: { attributes: [] }, // Don't include junction table data
            },
          ]
        : [];

    // Fetch categories with pagination
    const categories = await Category.findAndCountAll({
      where: whereClause,
      limit: limitNum,
      offset: offset,
      order: [["name", "ASC"]], // Sort alphabetically
      include: include,
      distinct: true, // Important when including associations for accurate count
    });

    const response = getPagingData(categories, pageNum, limitNum);

    // If we didn't include books but want count, we can add bookCount
    if (includeBooks !== "true") {
      for (let category of response.categories) {
        const bookCount = await category.countBooks();
        category.dataValues.bookCount = bookCount;
      }
    }

    logger.info(`Fetched ${categories.count} categories`);

    res.status(200).json({
      success: true,
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get category by ID with its books
// @route   GET /api/categories/:id
// @access  Public
exports.getCategoryById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Find category with its books
    const category = await Category.findByPk(id, {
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
          through: { attributes: [] },
          order: [["title", "ASC"]],
        },
      ],
    });

    if (!category) {
      throw new AppError("Category not found", 404);
    }

    // Get additional statistics
    const bookCount = category.books.length;

    logger.info(
      `Category fetched: ${category.name} (${id}) with ${bookCount} books`,
    );

    res.status(200).json({
      success: true,
      data: {
        ...category.toJSON(),
        statistics: {
          bookCount,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update category details
// @route   PUT /api/categories/:id
// @access  Public
exports.updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate request body
    const { error, value } = updateCategorySchema.validate(req.body);
    if (error) {
      throw new AppError(error.details[0].message, 400);
    }

    // Find category
    const category = await Category.findByPk(id);
    if (!category) {
      throw new AppError("Category not found", 404);
    }

    // If updating name, check if new name conflicts with existing category (case-insensitive)
    if (
      value.name &&
      value.name.toLowerCase() !== category.name.toLowerCase()
    ) {
      const existingCategory = await Category.findOne({
        where: {
          name: {
            [Op.iLike]: value.name,
          },
        },
      });
      if (existingCategory) {
        throw new AppError("A category with this name already exists", 409);
      }
    }

    // Prepare update data
    const updateData = {};
    if (value.name) updateData.name = value.name.trim();
    if (value.description !== undefined)
      updateData.description = value.description
        ? value.description.trim()
        : null;

    // Update category
    await category.update(updateData);

    logger.info(`Category updated successfully: ${category.name} (${id})`);

    res.status(200).json({
      success: true,
      message: "Category updated successfully",
      data: category,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete category
// @route   DELETE /api/categories/:id
// @access  Public
exports.deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Find category
    const category = await Category.findByPk(id);
    if (!category) {
      throw new AppError("Category not found", 404);
    }

    // Check if category has any books
    const bookCount = await category.countBooks();

    if (bookCount > 0) {
      throw new AppError(
        `Cannot delete category "${category.name}" because it has ${bookCount} book(s) associated. Please remove the category from these books first.`,
        400,
      );
    }

    // Delete category
    await category.destroy();

    logger.info(`Category deleted successfully: ${category.name} (${id})`);

    res.status(200).json({
      success: true,
      message: "Category deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get category statistics
// @route   GET /api/categories/stats
// @access  Public
exports.getCategoryStats = async (req, res, next) => {
  try {
    const categories = await Category.findAll({
      attributes: {
        include: [
          [sequelize.fn("COUNT", sequelize.col("books.id")), "bookCount"],
        ],
      },
      include: [
        {
          model: Book,
          as: "books",
          attributes: [],
          // ⬇️ THIS PREVENTS THE GROUP BY ERROR ⬇️
          through: { attributes: [] },
        },
      ],
      group: ["Category.id"],
      // Set this to false when using aggregation functions
      subQuery: false,
      order: [[sequelize.fn("COUNT", sequelize.col("books.id")), "DESC"]],
    });

    res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    next(error);
  }
};
