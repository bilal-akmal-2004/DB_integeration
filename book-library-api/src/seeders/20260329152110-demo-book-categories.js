"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.bulkInsert(
      "book_categories",
      [
        // Harry Potter books (Fiction + Fantasy)
        {
          book_id: "11111111-1111-1111-1111-222222222222",
          category_id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
        }, // Fiction
        {
          book_id: "11111111-1111-1111-1111-222222222222",
          category_id: "dddddddd-dddd-dddd-dddd-dddddddddddd",
        }, // Fantasy
        {
          book_id: "22222222-2222-2222-2222-222222222222",
          category_id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
        }, // Fiction
        {
          book_id: "22222222-2222-2222-2222-222222222222",
          category_id: "dddddddd-dddd-dddd-dddd-dddddddddddd",
        }, // Fantasy

        // Game of Thrones (Fiction + Fantasy)
        {
          book_id: "33333333-3333-3333-3333-333333333333",
          category_id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
        }, // Fiction
        {
          book_id: "33333333-3333-3333-3333-333333333333",
          category_id: "dddddddd-dddd-dddd-dddd-dddddddddddd",
        }, // Fantasy

        // Tolkien books (Fiction + Fantasy)
        {
          book_id: "44444444-4444-4444-4444-444444444444",
          category_id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
        }, // Fiction
        {
          book_id: "44444444-4444-4444-4444-444444444444",
          category_id: "dddddddd-dddd-dddd-dddd-dddddddddddd",
        }, // Fantasy
        {
          book_id: "55555555-5555-5555-5555-555555555555",
          category_id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
        }, // Fiction
        {
          book_id: "55555555-5555-5555-5555-555555555555",
          category_id: "dddddddd-dddd-dddd-dddd-dddddddddddd",
        }, // Fantasy

        // Murder on Orient Express (Fiction + Mystery)
        {
          book_id: "66666666-6666-6666-6666-666666666666",
          category_id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
        }, // Fiction
        {
          book_id: "66666666-6666-6666-6666-666666666666",
          category_id: "eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee",
        }, // Mystery

        // Stephen King books (Fiction + Horror)
        {
          book_id: "77777777-7777-7777-7777-777777777777",
          category_id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
        }, // Fiction
        {
          book_id: "77777777-7777-7777-7777-777777777777",
          category_id: "ffffffff-ffff-ffff-ffff-ffffffffffff",
        }, // Horror
        {
          book_id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaab",
          category_id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
        }, // Fiction
        {
          book_id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaab",
          category_id: "ffffffff-ffff-ffff-ffff-ffffffffffff",
        }, // Horror

        // Pride and Prejudice (Fiction + Romance)
        {
          book_id: "88888888-8888-8888-8888-888888888888",
          category_id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
        }, // Fiction
        {
          book_id: "88888888-8888-8888-8888-888888888888",
          category_id: "a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1",
        }, // Romance

        // The Old Man and the Sea (Fiction)
        {
          book_id: "99999999-9999-9999-9999-999999999999",
          category_id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
        }, // Fiction
      ],
      {},
    );
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete("book_categories", null, {});
  },
};
