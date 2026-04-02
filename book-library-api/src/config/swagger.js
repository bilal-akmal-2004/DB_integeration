const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Book Library API",
      version: "1.0.0",
      description:
        "A comprehensive RESTful API for managing a book library system with authors, categories, books, and cover image uploads to Google Cloud Storage.",
      contact: {
        name: "API Support",
        email: "support@booklibrary.com",
        url: "https://github.com/bilal-akmal-2004/DB_integeration/tree/main/book-library-api",
      },
      license: {
        name: "MIT",
        url: "https://opensource.org/licenses/MIT",
      },
    },
    servers: [
      {
        url: "http://localhost:3000/api",
        description: "Development server",
      },
      {
        url: "",
        description: "Production server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        Author: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid",
              description: "Unique identifier",
              example: "123e4567-e89b-12d3-a456-426614174000",
            },
            name: {
              type: "string",
              description: "Author name",
              example: "J.K. Rowling",
            },
            bio: {
              type: "string",
              description: "Author biography",
              example: "British author best known for Harry Potter series",
            },
            birthDate: {
              type: "string",
              format: "date",
              description: "Author birth date",
              example: "1965-07-31",
            },
            nationality: {
              type: "string",
              description: "Author nationality",
              example: "British",
            },
            createdAt: {
              type: "string",
              format: "date-time",
              description: "Creation timestamp",
            },
            updatedAt: {
              type: "string",
              format: "date-time",
              description: "Last update timestamp",
            },
          },
        },
        Category: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid",
              description: "Unique identifier",
            },
            name: {
              type: "string",
              description: "Category name",
              example: "Fiction",
            },
            description: {
              type: "string",
              description: "Category description",
              example: "Literary works based on imagination",
            },
            createdAt: {
              type: "string",
              format: "date-time",
            },
            updatedAt: {
              type: "string",
              format: "date-time",
            },
          },
        },
        Book: {
          type: "object",
          properties: {
            id: {
              type: "string",
              format: "uuid",
            },
            title: {
              type: "string",
              example: "Harry Potter and the Sorcerers Stone",
            },
            description: {
              type: "string",
              example: "First book in the Harry Potter series",
            },
            isbn: {
              type: "string",
              example: "9780439554930",
            },
            publishedYear: {
              type: "integer",
              example: 1997,
            },
            pageCount: {
              type: "integer",
              example: 309,
            },
            language: {
              type: "string",
              example: "English",
            },
            coverImageUrl: {
              type: "string",
              format: "url",
              description: "Google Cloud Storage URL for cover image",
            },
            authorId: {
              type: "string",
              format: "uuid",
            },
            createdAt: {
              type: "string",
              format: "date-time",
            },
            updatedAt: {
              type: "string",
              format: "date-time",
            },
          },
        },
        Error: {
          type: "object",
          properties: {
            success: {
              type: "boolean",
              example: false,
            },
            message: {
              type: "string",
              example: "Error message here",
            },
          },
        },
      },
    },
    tags: [
      {
        name: "Authors",
        description: "Author management endpoints",
      },
      {
        name: "Categories",
        description: "Category management endpoints",
      },
      {
        name: "Books",
        description: "Book management endpoints",
      },
      {
        name: "Book Covers",
        description: "Book cover image upload and management",
      },
    ],
  },
  apis: ["./src/routes/*.js", "./src/controllers/*.js"], // Path to the API routes and controllers
};

const specs = swaggerJsdoc(options);

module.exports = specs;
