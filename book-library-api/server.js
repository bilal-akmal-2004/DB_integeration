// Load environment variables
require("dotenv").config();

// Import dependencies
const express = require("express");
const cors = require("cors");
const swaggerUi = require("swagger-ui-express");
const swaggerSpecs = require("./src/config/swagger");

// Import custom modules (we'll create these later)
const { logger } = require("./src/utils/logger");
const errorHandler = require("./src/middleware/errorHandler");
const { testConnection } = require("./src/utils/dbConnection");
const db = require("./src/models");

//import routes here
const authorRoutes = require("./src/routes/authorRoutes");
const categoryRoutes = require("./src/routes/categoryRoutes");
const bookRoutes = require("./src/routes/bookRoutes");

// Create Express app
const app = express();

// Middleware
app.use(cors()); // Enable CORS for all routes
app.use(express.json()); // Parse JSON request bodies
app.use(express.urlencoded({ extended: true })); // Parse URL-encoded request bodies

// Basic logging middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.url}`);
  next();
});

// Test route to check if server is working
app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "Book Library API is running",
    timestamp: new Date().toISOString(),
  });
});

// Add a database test route (NEW)
app.get("/db-test", async (req, res) => {
  const isConnected = await testConnection();
  if (isConnected) {
    res.json({
      status: "success",
      message: "Database connection is working!",
      timestamp: new Date().toISOString(),
    });
  } else {
    res.status(500).json({
      status: "error",
      message: "Database connection failed",
      timestamp: new Date().toISOString(),
    });
  }
});

// Swagger documentation
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpecs, {
    explorer: true,
    customCss: ".swagger-ui .topbar { display: none }",
    customSiteTitle: "Book Library API Documentation",
  }),
);

// Add a route to serve swagger.json
app.get("/api-docs.json", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.send(swaggerSpecs);
});

// Use routes
app.use("/api/authors", authorRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/books", bookRoutes);

// Error handling middleware (should be last)
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3000;

const startServer = async () => {
  const dbConnected = await testConnection();

  if (dbConnected) {
    // Sync all models (optional - in development only)
    if (process.env.NODE_ENV === "development") {
      await db.sequelize.sync({ alter: false }); // Set to true only if you want to alter tables
      console.log("📦 Database models synchronized");
    }

    app.listen(PORT, () => {
      console.log(`\n🚀 Server is running on port ${PORT}`);
      console.log(`📚 Health check: http://localhost:${PORT}/health`);
      console.log(`🗄️  Database test: http://localhost:${PORT}/db-test`);
      console.log(`✅ All systems ready!\n`);
      logger.info(`Server started successfully on port ${PORT}`);
    });
  } else {
    console.error("\n❌ Cannot start server: Database connection failed");
    console.error("Please check your database configuration in .env file\n");
    process.exit(1);
  }
};

// Start the server
startServer();
