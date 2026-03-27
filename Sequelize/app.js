const { sequelize } = require("./models");

async function createUserWithPost() {
  const t = await sequelize.transaction();

  try {
    const user = await User.create({ name: "Ali" }, { transaction: t });

    const post = await Post.create(
      { title: "Hello", userId: user.id },
      { transaction: t },
    );

    await t.commit();
  } catch (error) {
    await t.rollback();
  }
}
