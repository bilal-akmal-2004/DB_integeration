"use strict";

// /** @type {import('sequelize-cli').Migration} */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("books", {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
        allowNull: false,
      },
      title: {
        type: Sequelize.STRING(200),
        allowNull: false,
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: true,
      },
      isbn: {
        type: Sequelize.STRING(13),
        allowNull: true,
        unique: true,
      },
      published_year: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      page_count: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      language: {
        type: Sequelize.STRING(50),
        allowNull: false,
        defaultValue: "English",
      },
      cover_image_url: {
        type: Sequelize.STRING(500),
        allowNull: true,
      },
      author_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "authors",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "RESTRICT",
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });

    // Create indexes for better query performance
    await queryInterface.addIndex("books", ["title"], {
      name: "books_title_index",
    });
    await queryInterface.addIndex("books", ["author_id"], {
      name: "books_author_id_index",
    });
    await queryInterface.addIndex("books", ["published_year"], {
      name: "books_published_year_index",
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("books");
  },
};
