const router = require("express").Router();

// Upsert user on register / login (used for community stats)
router.post("/", async (req, res) => {
  try {
    const { email, name, photoURL } = req.body;
    if (!email) return res.status(400).send({ message: "Email required" });
    const users = req.db.collection("users");
    await users.updateOne(
      { email },
      { $set: { name, photoURL }, $setOnInsert: { email, createdAt: new Date().toISOString() } },
      { upsert: true }
    );
    res.send({ success: true });
  } catch (err) {
    res.status(500).send({ message: "Failed to save user", error: err.message });
  }
});

module.exports = router;