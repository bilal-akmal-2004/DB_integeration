const { uploadFile, deleteFile, fileExists } = require("./storageService");
const { logger } = require("../utils/logger");
const path = require("path");
const { v4: uuidv4 } = require("uuid");

// Allowed image MIME types
const ALLOWED_IMAGE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/gif",
  "image/webp",
];

// Maximum file size (5MB)
const MAX_FILE_SIZE = 5 * 1024 * 1024;

/**
 * Validate image file
 * @param {Object} file - Multer file object
 * @returns {Object} - Validation result
 */
const validateImageFile = (file) => {
  if (!file) {
    return { valid: false, error: "No file provided" };
  }

  // Check file size
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File size exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB limit. Current size: ${(file.size / 1024 / 1024).toFixed(2)}MB`,
    };
  }

  // Check MIME type
  if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed types: ${ALLOWED_IMAGE_TYPES.join(", ")}. Received: ${file.mimetype}`,
    };
  }

  return { valid: true };
};

/**
 * Generate unique filename for book cover
 * @param {string} originalName - Original filename
 * @param {string} bookId - Book ID (optional)
 * @returns {string} - Unique filename
 */
const generateUniqueFilename = (originalName, bookId = null) => {
  const extension = path.extname(originalName);
  const timestamp = Date.now();
  const uuid = uuidv4();

  if (bookId) {
    return `books/${bookId}/cover-${timestamp}-${uuid}${extension}`;
  }
  return `books/cover-${timestamp}-${uuid}${extension}`;
};

/**
 * Upload book cover image
 * @param {Object} file - Multer file object
 * @param {string} bookId - Book ID (optional, for folder structure)
 * @returns {Promise<Object>} - Upload result with URL
 */
const uploadBookCover = async (file, bookId = null) => {
  try {
    // Validate file
    const validation = validateImageFile(file);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    // Generate unique filename
    const fileName = generateUniqueFilename(file.originalname, bookId);

    // Upload to GCS
    const result = await uploadFile(file.buffer, fileName, file.mimetype);

    logger.info(
      `Book cover uploaded: ${result.publicUrl} for book ${bookId || "unknown"}`,
    );

    return {
      ...result,
      fileName: fileName,
      originalName: file.originalname,
      size: file.size,
      mimeType: file.mimetype,
    };
  } catch (error) {
    logger.error("Error uploading book cover:", error);
    throw error;
  }
};

/**
 * Delete book cover image
 * @param {string} coverUrl - The URL of the cover image to delete
 * @returns {Promise<Object>} - Deletion result
 */
const deleteBookCover = async (coverUrl) => {
  try {
    if (!coverUrl) {
      return { success: true, message: "No cover URL provided" };
    }

    const result = await deleteFile(coverUrl);
    logger.info(`Book cover deleted: ${coverUrl}`);
    return result;
  } catch (error) {
    logger.error("Error deleting book cover:", error);
    // Don't throw - we don't want to fail the operation if cover deletion fails
    return { success: false, message: error.message };
  }
};

/**
 * Update book cover image (delete old, upload new)
 * @param {Object} newFile - New file to upload
 * @param {string} oldCoverUrl - Old cover URL to delete
 * @param {string} bookId - Book ID for folder structure
 * @returns {Promise<Object>} - Upload result
 */
const updateBookCover = async (newFile, oldCoverUrl, bookId = null) => {
  try {
    // Delete old cover if exists
    if (oldCoverUrl) {
      await deleteBookCover(oldCoverUrl);
    }

    // Upload new cover
    const result = await uploadBookCover(newFile, bookId);
    return result;
  } catch (error) {
    logger.error("Error updating book cover:", error);
    throw error;
  }
};

/**
 * Check if a cover image exists
 * @param {string} coverUrl - URL of the cover image
 * @returns {Promise<boolean>} - True if exists
 */
const coverImageExists = async (coverUrl) => {
  try {
    if (!coverUrl) return false;

    // Extract filename from URL
    const bucketName = process.env.GCS_BUCKET_NAME;
    const fileName = coverUrl.split(`${bucketName}/`)[1];
    if (!fileName) return false;

    return await fileExists(fileName);
  } catch (error) {
    logger.error("Error checking cover image existence:", error);
    return false;
  }
};

/**
 * Get cover image details
 * @param {string} coverUrl - URL of the cover image
 * @returns {Promise<Object>} - Image details
 */
const getCoverDetails = async (coverUrl) => {
  try {
    if (!coverUrl) return null;

    const exists = await coverImageExists(coverUrl);
    if (!exists) return null;

    return {
      url: coverUrl,
      exists: true,
      fileName: coverUrl.split(`${process.env.GCS_BUCKET_NAME}/`)[1],
    };
  } catch (error) {
    logger.error("Error getting cover details:", error);
    return null;
  }
};

module.exports = {
  uploadBookCover,
  deleteBookCover,
  updateBookCover,
  coverImageExists,
  getCoverDetails,
  validateImageFile,
  ALLOWED_IMAGE_TYPES,
  MAX_FILE_SIZE,
};
