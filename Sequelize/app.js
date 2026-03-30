const { sequelize, User, Post } = require("./models");

async function createUserWithPost() {
  const t = await sequelize.transaction();

  try {
    console.log(await Post.findAll());
    await t.commit();

    console.log("✅ Transaction successful!");
  } catch (error) {
    await t.rollback();

    console.error("❌ Error:", error.message);
  }
}

createUserWithPost();
