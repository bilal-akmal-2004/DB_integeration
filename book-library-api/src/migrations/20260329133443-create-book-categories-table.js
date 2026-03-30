"use strict";

// /** @type {import('sequelize-cli').Migration} */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("book_categories", {
      book_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "books",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
      category_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: "categories",
          key: "id",
        },
        onUpdate: "CASCADE",
        onDelete: "CASCADE",
      },
    });

    // Create composite primary key
    await queryInterface.addConstraint("book_categories", {
      fields: ["book_id", "category_id"],
      type: "primary key",
      name: "book_categories_pkey",
    });

    // Create indexes for faster queries
    await queryInterface.addIndex("book_categories", ["book_id"], {
      name: "book_categories_book_id_index",
    });
    await queryInterface.addIndex("book_categories", ["category_id"], {
      name: "book_categories_category_id_index",
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable("book_categories");
  },
};
