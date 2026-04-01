const { Storage } = require("@google-cloud/storage");
const path = require("path");
const { v4: uuidv4 } = require("uuid");
const { logger } = require("../utils/logger");

// Initialize Google Cloud Storage
let storage;
let bucket;

try {
  // Check if we're in production or development
  if (process.env.NODE_ENV === "production") {
    // In production, use the default service account
    storage = new Storage({
      projectId: process.env.GCS_PROJECT_ID,
    });
  } else {
    // In development, use the service account key file
    const keyFilePath = path.join(
      __dirname,
      "../../",
      process.env.GCS_KEY_FILE_PATH,
    );
    storage = new Storage({
      projectId: process.env.GCS_PROJECT_ID,
      keyFilename: keyFilePath,
    });
  }

  bucket = storage.bucket(process.env.GCS_BUCKET_NAME);

  logger.info(
    `Google Cloud Storage initialized for bucket: ${process.env.GCS_BUCKET_NAME}`,
  );
} catch (error) {
  logger.error("Failed to initialize Google Cloud Storage:", error);
}

/**
 * Upload a file to Google Cloud Storage
 * @param {Buffer} fileBuffer - The file buffer to upload
 * @param {string} originalName - Original filename
 * @param {string} mimeType - MIME type of the file
 * @returns {Promise<Object>} - Object containing file URL and public URL
 */
const uploadFile = async (fileBuffer, originalName, mimeType) => {
  try {
    // Generate a unique filename
    const extension = path.extname(originalName);
    const fileName = `books/${uuidv4()}${extension}`;

    // Create a reference to the file in the bucket
    const file = bucket.file(fileName);

    // Upload the file
    await file.save(fileBuffer, {
      metadata: {
        contentType: mimeType,
        metadata: {
          originalName: originalName,
          uploadedAt: new Date().toISOString(),
        },
      },
    });

    // Make the file publicly accessible (if you want public access)
    // await file.makePublic();

    // Get the public URL
    const publicUrl = `https://storage.googleapis.com/${process.env.GCS_BUCKET_NAME}/${fileName}`;

    logger.info(`File uploaded successfully: ${fileName}`);

    return {
      success: true,
      fileName: fileName,
      publicUrl: publicUrl,
      bucket: process.env.GCS_BUCKET_NAME,
    };
  } catch (error) {
    logger.error("Error uploading file to GCS:", error);
    throw new Error(`Failed to upload file: ${error.message}`);
  }
};

/**
 * Delete a file from Google Cloud Storage
 * @param {string} fileUrl - The full URL of the file to delete
 * @returns {Promise<Object>} - Success status
 */
const deleteFile = async (fileUrl) => {
  try {
    // Extract the filename from the URL
    const fileName = fileUrl.split(`${process.env.GCS_BUCKET_NAME}/`)[1];

    if (!fileName) {
      throw new Error("Invalid file URL");
    }

    // Get the file reference
    const file = bucket.file(fileName);

    // Check if file exists
    const [exists] = await file.exists();
    if (!exists) {
      logger.warn(`File does not exist: ${fileName}`);
      return {
        success: true,
        message: "File already deleted or does not exist",
      };
    }

    // Delete the file
    await file.delete();

    logger.info(`File deleted successfully: ${fileName}`);

    return {
      success: true,
      message: "File deleted successfully",
      fileName: fileName,
    };
  } catch (error) {
    logger.error("Error deleting file from GCS:", error);
    throw new Error(`Failed to delete file: ${error.message}`);
  }
};

/**
 * Get a signed URL for temporary access to private files
 * @param {string} fileName - The name of the file
 * @param {number} expiresIn - Expiration time in minutes (default: 60)
 * @returns {Promise<string>} - Signed URL
 */
const getSignedUrl = async (fileName, expiresIn = 60) => {
  try {
    const file = bucket.file(fileName);

    const [url] = await file.getSignedUrl({
      version: "v4",
      action: "read",
      expires: Date.now() + expiresIn * 60 * 1000, // expires in X minutes
    });

    return url;
  } catch (error) {
    logger.error("Error generating signed URL:", error);
    throw new Error(`Failed to generate signed URL: ${error.message}`);
  }
};

/**
 * Check if a file exists in the bucket
 * @param {string} fileName - The name of the file
 * @returns {Promise<boolean>} - True if file exists
 */
const fileExists = async (fileName) => {
  try {
    const file = bucket.file(fileName);
    const [exists] = await file.exists();
    return exists;
  } catch (error) {
    logger.error("Error checking file existence:", error);
    return false;
  }
};

/**
 * Get file metadata
 * @param {string} fileName - The name of the file
 * @returns {Promise<Object>} - File metadata
 */
const getFileMetadata = async (fileName) => {
  try {
    const file = bucket.file(fileName);
    const [metadata] = await file.getMetadata();
    return metadata;
  } catch (error) {
    logger.error("Error getting file metadata:", error);
    throw new Error(`Failed to get file metadata: ${error.message}`);
  }
};

/**
 * List all files in the bucket with optional prefix
 * @param {string} prefix - Optional prefix to filter files
 * @returns {Promise<Array>} - List of files
 */
const listFiles = async (prefix = "") => {
  try {
    const [files] = await bucket.getFiles({
      prefix: prefix,
    });

    return files.map((file) => ({
      name: file.name,
      size: file.metadata.size,
      contentType: file.metadata.contentType,
      updated: file.metadata.updated,
      publicUrl: `https://storage.googleapis.com/${process.env.GCS_BUCKET_NAME}/${file.name}`,
    }));
  } catch (error) {
    logger.error("Error listing files:", error);
    throw new Error(`Failed to list files: ${error.message}`);
  }
};

module.exports = {
  uploadFile,
  deleteFile,
  getSignedUrl,
  fileExists,
  getFileMetadata,
  listFiles,
};
