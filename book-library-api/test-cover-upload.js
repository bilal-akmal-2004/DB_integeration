require("dotenv").config();
const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const path = require("path");

const BASE_URL = "http://localhost:3000/api";

// Create a simple test image (you can also use an actual image file)
const createTestImage = () => {
  // Create a simple 1x1 pixel PNG (base64)
  const base64Image =
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
  const imageBuffer = Buffer.from(base64Image, "base64");
  const imagePath = path.join(__dirname, "test-cover.png");
  fs.writeFileSync(imagePath, imageBuffer);
  return imagePath;
};

let testBookId;

const testCoverUpload = async () => {
  console.log("\n📸 TESTING BOOK COVER UPLOAD\n" + "=".repeat(50));

  try {
    // First, get or create a test book
    console.log("\n1️⃣ Creating test book...");

    // Get an existing author
    const authorsResponse = await axios.get(`${BASE_URL}/authors?limit=1`);
    if (!authorsResponse.data.data.authors.length) {
      throw new Error("No authors found. Please run seeders first.");
    }
    const authorId = authorsResponse.data.data.authors[0].id;

    // Create a test book
    const bookResponse = await axios.post(`${BASE_URL}/books`, {
      title: "Test Book for Cover Upload",
      description:
        "This is a test book created to test cover image upload functionality.",
      publishedYear: 2024,
      pageCount: 100,
      language: "English",
      authorId: authorId,
    });

    testBookId = bookResponse.data.data.id;
    console.log(`   ✅ Test book created: ${testBookId}`);

    // Create test image
    console.log("\n2️⃣ Creating test image...");
    const testImagePath = createTestImage();
    console.log(`   ✅ Test image created: ${testImagePath}`);

    // Test 1: Upload cover image
    console.log("\n3️⃣ Testing POST /books/:id/cover - Upload Cover");
    const formData = new FormData();
    formData.append("coverImage", fs.createReadStream(testImagePath));

    const uploadResponse = await axios.post(
      `${BASE_URL}/books/${testBookId}/cover`,
      formData,
      {
        headers: {
          ...formData.getHeaders(),
        },
      },
    );

    console.log("   ✅ Cover uploaded successfully!");
    console.log(`   Cover URL: ${uploadResponse.data.data.coverImageUrl}`);
    console.log(`   File name: ${uploadResponse.data.data.fileName}`);
    console.log(
      `   File size: ${(uploadResponse.data.data.size / 1024).toFixed(2)} KB`,
    );

    // Test 2: Get book cover details
    console.log("\n4️⃣ Testing GET /books/:id/cover - Get Cover Details");
    const coverDetailsResponse = await axios.get(
      `${BASE_URL}/books/${testBookId}/cover`,
    );
    console.log("   ✅ Cover details retrieved");
    console.log(`   Book: ${coverDetailsResponse.data.data.title}`);
    console.log(`   Has cover: ${coverDetailsResponse.data.data.hasCover}`);

    // Test 3: Get book details with cover
    console.log("\n5️⃣ Testing GET /books/:id - Book with Cover");
    const bookDetailsResponse = await axios.get(
      `${BASE_URL}/books/${testBookId}`,
    );
    console.log("   ✅ Book details retrieved");
    console.log(`   Title: ${bookDetailsResponse.data.data.title}`);
    console.log(
      `   Cover URL: ${bookDetailsResponse.data.data.coverImageUrl || "None"}`,
    );

    // Test 4: Update book with new cover (replace)
    console.log("\n6️⃣ Testing POST /books/:id/cover - Replace Cover");
    const formData2 = new FormData();
    formData2.append("coverImage", fs.createReadStream(testImagePath));

    const updateCoverResponse = await axios.post(
      `${BASE_URL}/books/${testBookId}/cover`,
      formData2,
      {
        headers: {
          ...formData2.getHeaders(),
        },
      },
    );

    console.log("   ✅ Cover replaced successfully!");
    console.log(
      `   New cover URL: ${updateCoverResponse.data.data.coverImageUrl}`,
    );

    // Test 5: Delete cover image
    console.log("\n7️⃣ Testing DELETE /books/:id/cover - Delete Cover");
    const deleteResponse = await axios.delete(
      `${BASE_URL}/books/${testBookId}/cover`,
    );
    console.log("   ✅ Cover deleted successfully");
    console.log(`   Message: ${deleteResponse.data.message}`);

    // Test 6: Verify cover is deleted
    console.log("\n8️⃣ Verifying cover deletion");
    try {
      await axios.get(`${BASE_URL}/books/${testBookId}/cover`);
    } catch (error) {
      if (error.response.status === 404) {
        console.log("   ✅ Cover no longer exists (correct)");
      }
    }

    // Test 7: Upload invalid file type
    console.log("\n9️⃣ Testing validation - Upload invalid file type");
    const invalidFormData = new FormData();
    const textFilePath = path.join(__dirname, "test.txt");
    fs.writeFileSync(textFilePath, "This is a test text file");
    invalidFormData.append("coverImage", fs.createReadStream(textFilePath));

    try {
      await axios.post(
        `${BASE_URL}/books/${testBookId}/cover`,
        invalidFormData,
        {
          headers: {
            ...invalidFormData.getHeaders(),
          },
        },
      );
      console.log("   ⚠️  This should have failed!");
    } catch (error) {
      if (error.response.status === 400) {
        console.log("   ✅ Validation working - invalid file type rejected");
        console.log(`   Error: ${error.response.data.message}`);
      }
    }

    // Test 8: Upload oversized file (if you have one)
    console.log("\n🔟 Testing validation - File size limit");
    console.log(
      "   ℹ️  Skipping oversized file test (would require a file >5MB)",
    );

    // Clean up test files
    console.log("\n🧹 Cleaning up test files...");
    fs.unlinkSync(testImagePath);
    if (fs.existsSync(textFilePath)) fs.unlinkSync(textFilePath);
    console.log("   ✅ Test files cleaned up");

    // Clean up test book
    console.log("\n🧹 Cleaning up test book...");
    await axios.delete(`${BASE_URL}/books/${testBookId}`);
    console.log("   ✅ Test book deleted");

    console.log("\n" + "=".repeat(50));
    console.log("✅ ALL COVER UPLOAD TESTS PASSED!\n");
  } catch (error) {
    console.error(
      "\n❌ Test failed:",
      error.response?.data?.message || error.message,
    );
    console.error("Status:", error.response?.status);
    if (error.response?.data) {
      console.error("Response:", error.response.data);
    }

    // Clean up on error
    try {
      if (testBookId) {
        await axios.delete(`${BASE_URL}/books/${testBookId}`);
      }
    } catch (cleanupError) {
      console.error("Cleanup error:", cleanupError.message);
    }

    process.exit(1);
  }
};

// Run tests
testCoverUpload();
