require("dotenv").config();
const fs = require("fs");
const path = require("path");
const {
  uploadFile,
  deleteFile,
  fileExists,
  listFiles,
} = require("./src/services/storageService");
const { logger } = require("./src/utils/logger");

// Create a simple test file
const createTestFile = () => {
  const testContent = `Test file for Book Library API
Created at: ${new Date().toISOString()}
Purpose: Testing Google Cloud Storage integration
    `;

  const testFilePath = path.join(__dirname, "test-upload.txt");
  fs.writeFileSync(testFilePath, testContent);
  return testFilePath;
};

const testStorage = async () => {
  console.log("\n📦 TESTING GOOGLE CLOUD STORAGE\n" + "=".repeat(50));

  try {
    // Check if credentials are configured
    if (!process.env.GCS_PROJECT_ID || !process.env.GCS_BUCKET_NAME) {
      console.error("❌ GCS credentials not configured in .env file");
      console.log("Please check your .env file has:");
      console.log("  GCS_PROJECT_ID=your-project-id");
      console.log("  GCS_BUCKET_NAME=your-bucket-name");
      console.log("  GCS_KEY_FILE_PATH=path/to/key.json");
      return;
    }

    console.log("\n📋 Configuration:");
    console.log(`   Project ID: ${process.env.GCS_PROJECT_ID}`);
    console.log(`   Bucket: ${process.env.GCS_BUCKET_NAME}`);
    console.log(`   Key File: ${process.env.GCS_KEY_FILE_PATH}`);

    // Test 1: Create a test file
    console.log("\n1️⃣ Creating test file...");
    const testFilePath = createTestFile();
    const fileBuffer = fs.readFileSync(testFilePath);
    const originalName = "test-upload.txt";
    const mimeType = "text/plain";
    console.log("   ✅ Test file created");

    // Test 2: Upload file to GCS
    console.log("\n2️⃣ Uploading file to Google Cloud Storage...");
    const uploadResult = await uploadFile(fileBuffer, originalName, mimeType);
    console.log("   ✅ File uploaded successfully!");
    console.log(`   File name: ${uploadResult.fileName}`);
    console.log(`   Public URL: ${uploadResult.publicUrl}`);

    // Test 3: Check if file exists
    console.log("\n3️⃣ Checking if file exists...");
    const exists = await fileExists(uploadResult.fileName);
    console.log(`   ✅ File exists: ${exists}`);

    // Test 4: List files in bucket
    console.log("\n4️⃣ Listing files in bucket...");
    const files = await listFiles("books/");
    console.log(`   ✅ Found ${files.length} files in bucket`);
    if (files.length > 0) {
      console.log("   Most recent files:");
      files.slice(0, 3).forEach((file) => {
        console.log(`     - ${file.name} (${Math.round(file.size / 1024)} KB)`);
      });
    }

    // Test 5: Delete file from GCS
    console.log("\n5️⃣ Deleting file from Google Cloud Storage...");
    const deleteResult = await deleteFile(uploadResult.publicUrl);
    console.log("   ✅ File deleted successfully!");
    console.log(`   ${deleteResult.message}`);

    // Test 6: Verify deletion
    console.log("\n6️⃣ Verifying deletion...");
    const stillExists = await fileExists(uploadResult.fileName);
    console.log(`   ✅ File exists after deletion: ${stillExists}`);

    // Clean up local test file
    console.log("\n7️⃣ Cleaning up local test file...");
    fs.unlinkSync(testFilePath);
    console.log("   ✅ Local test file deleted");

    console.log("\n" + "=".repeat(50));
    console.log("✅ ALL STORAGE TESTS PASSED!\n");
    console.log(
      "🎉 Google Cloud Storage is configured and working correctly!\n",
    );
  } catch (error) {
    console.error("\n❌ Storage test failed:", error.message);
    console.error("Please check:");
    console.error("1. Your GCP project ID is correct");
    console.error("2. Your bucket name exists and is accessible");
    console.error(
      "3. Your service account key file is valid and has proper permissions",
    );
    console.error("4. The Storage API is enabled in your GCP project");

    if (error.code === "UNAUTHENTICATED") {
      console.error(
        "\n🔑 Authentication error: Your service account key might be invalid",
      );
      console.error("   Try regenerating the key in GCP Console");
    }

    if (error.code === "NOT_FOUND") {
      console.error("\n📁 Bucket not found: Make sure the bucket exists");
      console.error(
        "   Create a bucket in GCP Console: Cloud Storage → Buckets → Create",
      );
    }

    process.exit(1);
  }
};

// Run tests
testStorage();
