"use strict";

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert("Users", [
      {
        name: "Ali",
        email: "ali@test.com",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Bilal",
        email: "bilal@test.com",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Sara",
        email: "sara@test.com",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Ahmed",
        email: "ahmed@test.com",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        name: "Fatima",
        email: "fatima@test.com",
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("Users", null, {});
  },
};
