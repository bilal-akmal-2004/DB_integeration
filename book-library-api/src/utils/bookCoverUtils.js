const {
  uploadFile,
  deleteFile,
  fileExists,
} = require("../services/storageService");
const { logger } = require("./logger");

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
      error: `File size exceeds ${MAX_FILE_SIZE / 1024 / 1024}MB limit`,
    };
  }

  // Check MIME type
  if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    return {
      valid: false,
      error: `Invalid file type. Allowed types: ${ALLOWED_IMAGE_TYPES.join(", ")}`,
    };
  }

  return { valid: true };
};

/**
 * Upload book cover image
 * @param {Object} file - Multer file object
 * @returns {Promise<Object>} - Upload result with URL
 */
const uploadBookCover = async (file) => {
  try {
    // Validate file
    const validation = validateImageFile(file);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    // Upload to GCS
    const result = await uploadFile(
      file.buffer,
      file.originalname,
      file.mimetype,
    );

    logger.info(`Book cover uploaded: ${result.publicUrl}`);

    return result;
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
 * @returns {Promise<Object>} - Upload result
 */
const updateBookCover = async (newFile, oldCoverUrl) => {
  try {
    // Delete old cover if exists
    if (oldCoverUrl) {
      await deleteBookCover(oldCoverUrl);
    }

    // Upload new cover
    const result = await uploadBookCover(newFile);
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
    const fileName = coverUrl.split(`${process.env.GCS_BUCKET_NAME}/`)[1];
    if (!fileName) return false;

    return await fileExists(fileName);
  } catch (error) {
    logger.error("Error checking cover image existence:", error);
    return false;
  }
};

module.exports = {
  uploadBookCover,
  deleteBookCover,
  updateBookCover,
  coverImageExists,
  validateImageFile,
  ALLOWED_IMAGE_TYPES,
  MAX_FILE_SIZE,
};
