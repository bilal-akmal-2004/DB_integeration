"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.bulkInsert(
      "books",
      [
        {
          id: "11111111-1111-1111-1111-222222222222",
          title: "Harry Potter and the Sorcerers Stone",
          description:
            "The first novel in the Harry Potter series. It follows Harry Potter, a young wizard who discovers his magical heritage.",
          isbn: "9780439554930",
          published_year: 1997,
          page_count: 309,
          language: "English",
          cover_image_url:
            "https://storage.googleapis.com/books-covers/harry_potter_1.jpg",
          author_id: "11111111-1111-1111-1111-111111111111",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "22222222-2222-2222-2222-222222222222",
          title: "Harry Potter and the Chamber of Secrets",
          description:
            "The second novel in the Harry Potter series. Harry returns to Hogwarts for his second year.",
          isbn: "9780439554893",
          published_year: 1998,
          page_count: 341,
          language: "English",
          cover_image_url:
            "https://storage.googleapis.com/books-covers/harry_potter_2.jpg",
          author_id: "11111111-1111-1111-1111-111111111111",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "33333333-3333-3333-3333-333333333333",
          title: "A Game of Thrones",
          description:
            "First book in A Song of Ice and Fire series. Seven noble families fight for control of the mythical land of Westeros.",
          isbn: "9780553103540",
          published_year: 1996,
          page_count: 694,
          language: "English",
          cover_image_url:
            "https://storage.googleapis.com/books-covers/game_of_thrones.jpg",
          author_id: "22222222-2222-2222-2222-222222222222",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "44444444-4444-4444-4444-444444444444",
          title: "The Hobbit",
          description:
            "Fantasy novel about the journey of Bilbo Baggins who is recruited by the wizard Gandalf to help a group of dwarves reclaim their treasure.",
          isbn: "9780547928227",
          published_year: 1937,
          page_count: 310,
          language: "English",
          cover_image_url:
            "https://storage.googleapis.com/books-covers/the_hobbit.jpg",
          author_id: "33333333-3333-3333-3333-333333333333",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "55555555-5555-5555-5555-555555555555",
          title: "The Fellowship of the Ring",
          description:
            "First volume of The Lord of the Rings. A young hobbit named Frodo Baggins inherits a powerful ring and must destroy it.",
          isbn: "9780547928210",
          published_year: 1954,
          page_count: 423,
          language: "English",
          cover_image_url:
            "https://storage.googleapis.com/books-covers/fellowship.jpg",
          author_id: "33333333-3333-3333-3333-333333333333",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "66666666-6666-6666-6666-666666666666",
          title: "Murder on the Orient Express",
          description:
            "Famous detective Hercule Poirot investigates a murder on a luxurious train traveling through Europe.",
          isbn: "9780062693662",
          published_year: 1934,
          page_count: 256,
          language: "English",
          cover_image_url:
            "https://storage.googleapis.com/books-covers/orient_express.jpg",
          author_id: "44444444-4444-4444-4444-444444444444",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "77777777-7777-7777-7777-777777777777",
          title: "The Shining",
          description:
            "A family becomes the winter caretakers of an isolated hotel, where the father is slowly driven mad by supernatural forces.",
          isbn: "9780385121675",
          published_year: 1977,
          page_count: 447,
          language: "English",
          cover_image_url:
            "https://storage.googleapis.com/books-covers/the_shining.jpg",
          author_id: "55555555-5555-5555-5555-555555555555",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "88888888-8888-8888-8888-888888888888",
          title: "Pride and Prejudice",
          description:
            "The romantic clash between the opinionated Elizabeth Bennet and her proud beau, Mr. Darcy.",
          isbn: "9780141439518",
          published_year: 1813,
          page_count: 279,
          language: "English",
          cover_image_url:
            "https://storage.googleapis.com/books-covers/pride_prejudice.jpg",
          author_id: "66666666-6666-6666-6666-666666666666",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "99999999-9999-9999-9999-999999999999",
          title: "The Old Man and the Sea",
          description:
            "Story of an aging Cuban fisherman and his struggle with a giant marlin in the Gulf Stream.",
          isbn: "9780684801223",
          published_year: 1952,
          page_count: 127,
          language: "English",
          cover_image_url:
            "https://storage.googleapis.com/books-covers/old_man_sea.jpg",
          author_id: "77777777-7777-7777-7777-777777777777",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaab",
          title: "It",
          description:
            "Seven children terrorized by a shapeshifting entity that returns 27 years later to haunt them as adults.",
          isbn: "9780450411434",
          published_year: 1986,
          page_count: 1138,
          language: "English",
          cover_image_url: "https://storage.googleapis.com/books-covers/it.jpg",
          author_id: "55555555-5555-5555-5555-555555555555",
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {},
    );
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete("books", null, {});
  },
};
