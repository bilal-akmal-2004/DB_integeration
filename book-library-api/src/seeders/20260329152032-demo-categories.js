"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.bulkInsert(
      "categories",
      [
        {
          id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
          name: "Fiction",
          description: "Literary works based on imagination rather than fact.",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb",
          name: "Non-Fiction",
          description: "Prose writing based on facts and real events.",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "cccccccc-cccc-cccc-cccc-cccccccccccc",
          name: "Science Fiction",
          description: "Fiction dealing with futuristic settings and tech.",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "dddddddd-dddd-dddd-dddd-dddddddddddd",
          name: "Fantasy",
          description: "Fiction that uses magic or supernatural elements.",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "eeeeeeee-eeee-eeee-eeee-eeeeeeeeeeee",
          name: "Mystery",
          description: "Fiction dealing with the solution of a crime.",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "ffffffff-ffff-ffff-ffff-ffffffffffff",
          name: "Horror",
          description: "Fiction intended to scare or horrify.",
          created_at: new Date(),
          updated_at: new Date(),
        },
        // FIXED UUIDs BELOW (using 0-9 and a-f only)
        {
          id: "a1a1a1a1-a1a1-a1a1-a1a1-a1a1a1a1a1a1",
          name: "Romance",
          description: "Fiction focusing on romantic love.",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "b2b2b2b2-b2b2-b2b2-b2b2-b2b2b2b2b2b2",
          name: "History",
          description: "Non-fiction account of past events.",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "c3c3c3c3-c3c3-c3c3-c3c3-c3c3c3c3c3c3",
          name: "Science",
          description: "Study of the physical and natural world.",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "d4d4d4d4-d4d4-d4d4-d4d4-d4d4d4d4d4d4",
          name: "Biography",
          description: "Detailed description of a person's life.",
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {},
    );
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete("categories", null, {});
  },
};
