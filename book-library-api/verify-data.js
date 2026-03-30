require("dotenv").config();
const { sequelize, Author, Category, Book } = require("./src/models");

const verifyData = async () => {
  try {
    console.log("\n📊 VERIFYING DATABASE POPULATION\n" + "=".repeat(40));

    // Count records
    const authorCount = await Author.count();
    const categoryCount = await Category.count();
    const bookCount = await Book.count();

    console.log(`\n📈 Record Counts:`);
    console.log(`   Authors: ${authorCount}`);
    console.log(`   Categories: ${categoryCount}`);
    console.log(`   Books: ${bookCount}`);

    // Get all authors with their books
    const authors = await Author.findAll({
      include: [
        {
          model: Book,
          as: "books",
        },
      ],
    });

    console.log(`\n👨‍💼 Authors and Their Books:`);
    authors.forEach((author) => {
      console.log(`\n   📝 ${author.name} (${author.nationality})`);
      console.log(
        `      Books: ${author.books.map((b) => b.title).join(", ") || "No books yet"}`,
      );
    });

    // Get all categories with their books
    const categories = await Category.findAll({
      include: [
        {
          model: Book,
          as: "books",
        },
      ],
    });

    console.log(`\n\n🏷️  Categories and Their Books:`);
    categories.forEach((category) => {
      if (category.books.length > 0) {
        console.log(`\n   📚 ${category.name}:`);
        category.books.forEach((book) => {
          console.log(`      - ${book.title}`);
        });
      }
    });

    // Get detailed book information
    const books = await Book.findAll({
      include: [
        { model: Author, as: "author" },
        { model: Category, as: "categories" },
      ],
      limit: 5,
    });

    console.log(`\n\n📖 Sample Books with Full Details:`);
    books.forEach((book) => {
      console.log(`\n   📘 "${book.title}"`);
      console.log(`      Author: ${book.author.name}`);
      console.log(`      Year: ${book.publishedYear}`);
      console.log(`      Pages: ${book.pageCount}`);
      console.log(
        `      Categories: ${book.categories.map((c) => c.name).join(", ")}`,
      );
    });

    console.log("\n" + "=".repeat(40));
    console.log("✅ Database verification completed successfully!\n");
  } catch (error) {
    console.error("❌ Error:", error.message);
  } finally {
    await sequelize.close();
  }
};

verifyData();
