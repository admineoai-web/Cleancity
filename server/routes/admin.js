const router = require("express").Router();
const { ObjectId } = require("mongodb");
const { getAuth } = require("../config/firebaseAdmin");
const verifyToken = require("../middleware/verifyToken");
const verifyAdmin = require("../middleware/verifyAdmin");

const validId = (id) => ObjectId.isValid(id);

// Any logged-in user can ask "am I admin?"
router.get("/check", verifyToken, (req, res) => {
  res.send({ isAdmin: verifyAdmin.isAdminEmail(req.user.email) });
});

// Everything below requires admin
router.use(verifyToken, verifyAdmin);

router.get("/stats", async (req, res) => {
  try {
    const db = req.db;
    const [users, issues, ongoing, ended, contributions, byCategory, collected] = await Promise.all([
      db.collection("users").countDocuments(),
      db.collection("issues").countDocuments(),
      db.collection("issues").countDocuments({ status: "ongoing" }),
      db.collection("issues").countDocuments({ status: "ended" }),
      db.collection("contributions").countDocuments(),
      db.collection("issues").aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]).toArray(),
      db.collection("contributions").aggregate([{ $group: { _id: null, total: { $sum: "$amount" } } }]).toArray(),
    ]);
    res.send({
      users,
      issues,
      ongoing,
      ended,
      contributions,
      totalCollected: collected[0]?.total || 0,
      byCategory,
    });
  } catch (err) {
    res.status(500).send({ message: "Failed to fetch admin stats", error: err.message });
  }
});

// Users
router.get("/users", async (req, res) => {
  try {
    const users = await req.db.collection("users").find().sort({ createdAt: -1 }).toArray();
    res.send(users);
  } catch (err) {
    res.status(500).send({ message: "Failed to fetch users", error: err.message });
  }
});

router.delete("/users/:id", async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(400).send({ message: "Invalid id" });
    const users = req.db.collection("users");
    const target = await users.findOne({ _id: new ObjectId(req.params.id) });
    if (!target) return res.status(404).send({ message: "User not found" });
    if (verifyAdmin.isAdminEmail(target.email)) {
      return res.status(400).send({ message: "Admin accounts cannot be deleted" });
    }
    await users.deleteOne({ _id: target._id });
    try {
      const fbUser = await getAuth().getUserByEmail(target.email);
      await getAuth().deleteUser(fbUser.uid);
    } catch {
      // user may not exist in Firebase anymore or emulator is offline; ignore
    }
    res.send({ success: true });
  } catch (err) {
    res.status(500).send({ message: "Failed to delete user", error: err.message });
  }
});

// Issues
router.get("/issues", async (req, res) => {
  try {
    const issues = await req.db.collection("issues").find().sort({ date: -1 }).toArray();
    res.send(issues);
  } catch (err) {
    res.status(500).send({ message: "Failed to fetch issues", error: err.message });
  }
});

router.patch("/issues/:id", async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(400).send({ message: "Invalid id" });
    const { status } = req.body;
    if (!["ongoing", "ended"].includes(status)) {
      return res.status(400).send({ message: "Invalid status" });
    }
    const result = await req.db
      .collection("issues")
      .updateOne({ _id: new ObjectId(req.params.id) }, { $set: { status } });
    res.send(result);
  } catch (err) {
    res.status(500).send({ message: "Failed to update issue status", error: err.message });
  }
});

router.delete("/issues/:id", async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(400).send({ message: "Invalid id" });
    const result = await req.db.collection("issues").deleteOne({ _id: new ObjectId(req.params.id) });
    res.send(result);
  } catch (err) {
    res.status(500).send({ message: "Failed to delete issue", error: err.message });
  }
});

// Contributions
router.get("/contributions", async (req, res) => {
  try {
    const list = await req.db.collection("contributions").find().sort({ date: -1 }).toArray();
    res.send(list);
  } catch (err) {
    res.status(500).send({ message: "Failed to fetch contributions", error: err.message });
  }
});

module.exports = router;