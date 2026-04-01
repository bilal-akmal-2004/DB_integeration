const multer = require("multer");
const { AppError } = require("./errorHandler");

// Configure multer for memory storage (since we'll upload to GCS)
const storage = multer.memoryStorage();

// File filter function for images
const imageFileFilter = (req, file, cb) => {
  const allowedMimes = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/gif",
    "image/webp",
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new AppError(
        "Invalid file type. Only JPEG, PNG, GIF, and WEBP images are allowed.",
        400,
      ),
      false,
    );
  }
};

// Configure multer for book covers
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
    files: 1, // Only one file at a time
  },
  fileFilter: imageFileFilter,
});

// Middleware for single file upload
const uploadBookCover = upload.single("coverImage");

// Error handler for multer errors
const handleMulterError = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return next(new AppError("File too large. Maximum size is 5MB.", 400));
    }
    if (err.code === "LIMIT_FILE_COUNT") {
      return next(
        new AppError("Only one file can be uploaded at a time.", 400),
      );
    }
    if (err.code === "LIMIT_UNEXPECTED_FILE") {
      return next(
        new AppError(
          'Unexpected field. Field name should be "coverImage".',
          400,
        ),
      );
    }
    return next(new AppError(`Upload error: ${err.message}`, 400));
  }
  next(err);
};

module.exports = {
  uploadBookCover,
  handleMulterError,
};
