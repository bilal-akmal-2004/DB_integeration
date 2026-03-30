const { Sequelize } = require("sequelize");
const { logger } = require("./logger");
const config = require("../config/database");

// Get environment
const env = process.env.NODE_ENV || "development";
const dbConfig = config[env];

// Create Sequelize instance
const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    port: dbConfig.port,
    dialect: dbConfig.dialect,
    logging: dbConfig.logging ? (msg) => logger.debug(msg) : false,
    pool: {
      max: 5, // Maximum number of connections
      min: 0, // Minimum number of connections
      acquire: 30000, // Maximum time (ms) to get connection
      idle: 10000, // Maximum time (ms) connection can be idle
    },
  },
);

// Test database connection
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    logger.info("✅ Database connection has been established successfully.");
    console.log("✅ PostgreSQL connected successfully!");
    return true;
  } catch (error) {
    logger.error("❌ Unable to connect to the database:", error);
    console.error("❌ Database connection failed:", error.message);
    return false;
  }
};

module.exports = {
  sequelize,
  testConnection,
};
