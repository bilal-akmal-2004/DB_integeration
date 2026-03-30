require("dotenv").config();
const { sequelize, Author, Category, Book } = require("./src/models");

const testRelationships = async () => {
  try {
    console.log("Testing relationships...\n");

    // Test 1: Create an author
    const author = await Author.create({
      name: "J.K. Rowling",
      bio: "British author best known for Harry Potter series",
      nationality: "British",
      birthDate: "1965-07-31",
    });
    console.log("✅ Created author:", author.name);

    // Test 2: Create categories
    const fiction = await Category.create({
      name: "Fiction",
      description: "Literary works based on imagination",
    });
    const fantasy = await Category.create({
      name: "Fantasy",
      description: "Magic and supernatural elements",
    });
    console.log("✅ Created categories:", fiction.name, fantasy.name);

    // Test 3: Create a book
    const book = await Book.create({
      title: "Harry Potter and the Sorcerers Stone",
      description: "First book in the Harry Potter series",
      isbn: "9780439554930",
      publishedYear: 1997,
      pageCount: 309,
      language: "English",
      authorId: author.id,
    });
    console.log("✅ Created book:", book.title);

    // Test 4: Add categories to book (Many-to-Many)
    await book.addCategories([fiction, fantasy]);
    console.log("✅ Added categories to book");

    // Test 5: Retrieve book with author and categories
    const bookWithDetails = await Book.findByPk(book.id, {
      include: [
        { model: Author, as: "author" },
        { model: Category, as: "categories" },
      ],
    });

    console.log("\n📚 Book Details:");
    console.log("Title:", bookWithDetails.title);
    console.log("Author:", bookWithDetails.author.name);
    console.log(
      "Categories:",
      bookWithDetails.categories.map((c) => c.name).join(", "),
    );

    console.log("\n✅ All relationship tests passed!");

    // Clean up test data
    await book.destroy();
    await author.destroy();
    await fiction.destroy();
    await fantasy.destroy();
    console.log("\n🧹 Test data cleaned up");
  } catch (error) {
    console.error("❌ Error:", error.message);
    console.error(error);
  } finally {
    await sequelize.close();
  }
};

testRelationships();
