"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    return queryInterface.bulkInsert(
      "authors",
      [
        {
          id: "11111111-1111-1111-1111-111111111111",
          name: "J.K. Rowling",
          bio: "British author best known for the Harry Potter fantasy series. Her books have won multiple awards and sold more than 500 million copies worldwide.",
          birth_date: "1965-07-31",
          nationality: "British",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "22222222-2222-2222-2222-222222222222",
          name: "George R.R. Martin",
          bio: "American novelist and short story writer in the fantasy, horror, and science fiction genres. He is best known for A Song of Ice and Fire series.",
          birth_date: "1948-09-20",
          nationality: "American",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "33333333-3333-3333-3333-333333333333",
          name: "J.R.R. Tolkien",
          bio: "English writer, poet, philologist, and academic, best known as the author of The Hobbit and The Lord of the Rings.",
          birth_date: "1892-01-03",
          nationality: "British",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "44444444-4444-4444-4444-444444444444",
          name: "Agatha Christie",
          bio: "English writer known for her 66 detective novels and 14 short story collections, particularly those revolving around fictional detectives Hercule Poirot and Miss Marple.",
          birth_date: "1890-09-15",
          nationality: "British",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "55555555-5555-5555-5555-555555555555",
          name: "Stephen King",
          bio: "American author of horror, supernatural fiction, suspense, crime, science-fiction, and fantasy novels. His books have sold more than 350 million copies.",
          birth_date: "1947-09-21",
          nationality: "American",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "66666666-6666-6666-6666-666666666666",
          name: "Jane Austen",
          bio: "English novelist known primarily for her six major novels, which interpret, critique and comment upon the British landed gentry at the end of the 18th century.",
          birth_date: "1775-12-16",
          nationality: "British",
          created_at: new Date(),
          updated_at: new Date(),
        },
        {
          id: "77777777-7777-7777-7777-777777777777",
          name: "Ernest Hemingway",
          bio: "American novelist, short-story writer, and journalist. His economical and understated style had a strong influence on 20th-century fiction.",
          birth_date: "1899-07-21",
          nationality: "American",
          created_at: new Date(),
          updated_at: new Date(),
        },
      ],
      {},
    );
  },

  down: async (queryInterface, Sequelize) => {
    return queryInterface.bulkDelete("authors", null, {});
  },
};
