const router = require("express").Router();
const { ObjectId } = require("mongodb");
const verifyToken = require("../middleware/verifyToken");

const validId = (id) => ObjectId.isValid(id);

// Public: all issues (optional ?category= & ?search=)
router.get("/", async (req, res) => {
  try {
    const { category, search } = req.query;
    const query = {};
    if (category) query.category = category;
    if (search) {
      const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      query.title = { $regex: escaped, $options: "i" };
    }
    const issues = await req.db.collection("issues").find(query).sort({ date: -1 }).toArray();
    res.send(issues);
  } catch (err) {
    res.status(500).send({ message: "Failed to fetch issues", error: err.message });
  }
});

// Public: latest 6
router.get("/recent", async (req, res) => {
  try {
    const issues = await req.db.collection("issues").find().sort({ date: -1 }).limit(6).toArray();
    res.send(issues);
  } catch (err) {
    res.status(500).send({ message: "Failed to fetch recent issues", error: err.message });
  }
});

// Public: community stats
router.get("/stats", async (req, res) => {
  try {
    const db = req.db;
    const [users, resolved, pending] = await Promise.all([
      db.collection("users").countDocuments(),
      db.collection("issues").countDocuments({ status: "ended" }),
      db.collection("issues").countDocuments({ status: "ongoing" }),
    ]);
    res.send({ users, resolved, pending });
  } catch (err) {
    res.status(500).send({ message: "Failed to fetch stats", error: err.message });
  }
});

// Private: my issues
router.get("/my", verifyToken, async (req, res) => {
  try {
    const issues = await req.db
      .collection("issues")
      .find({ email: req.user.email })
      .sort({ date: -1 })
      .toArray();
    res.send(issues);
  } catch (err) {
    res.status(500).send({ message: "Failed to fetch user issues", error: err.message });
  }
});

// Private: single issue
router.get("/:id", verifyToken, async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(400).send({ message: "Invalid id" });
    const issue = await req.db.collection("issues").findOne({ _id: new ObjectId(req.params.id) });
    if (!issue) return res.status(404).send({ message: "Issue not found" });
    res.send(issue);
  } catch (err) {
    res.status(500).send({ message: "Failed to fetch issue", error: err.message });
  }
});

// Private: create
router.post("/", verifyToken, async (req, res) => {
  try {
    const { title, category, location, description, image, amount, phone } = req.body;
    if (!title || !category || !location || !description || !image) {
      return res.status(400).send({ message: "Missing required fields" });
    }
    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount < 0) {
      return res.status(400).send({ message: "Amount must be a non-negative number" });
    }
    const doc = {
      title,
      category,
      location,
      description,
      image,
      amount: numAmount,
      phone: phone || "",
      status: "ongoing",
      email: req.user.email, // always taken from the verified token
      date: new Date().toISOString(),
    };
    const result = await req.db.collection("issues").insertOne(doc);
    res.send(result);
  } catch (err) {
    res.status(500).send({ message: "Failed to create issue", error: err.message });
  }
});

// Private: update (owner only)
router.patch("/:id", verifyToken, async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(400).send({ message: "Invalid id" });
    const { title, category, amount, description, status, phone } = req.body;
    const update = {};
    if (title) update.title = title;
    if (category) update.category = category;
    if (description) update.description = description;
    if (phone !== undefined) update.phone = phone;
    if (amount !== undefined) {
      const numAmount = Number(amount);
      if (isNaN(numAmount) || numAmount < 0) {
        return res.status(400).send({ message: "Amount must be a non-negative number" });
      }
      update.amount = numAmount;
    }
    if (["ongoing", "ended"].includes(status)) update.status = status;

    const result = await req.db
      .collection("issues")
      .updateOne({ _id: new ObjectId(req.params.id), email: req.user.email }, { $set: update });
    if (!result.matchedCount) return res.status(403).send({ message: "Not allowed" });
    res.send(result);
  } catch (err) {
    res.status(500).send({ message: "Failed to update issue", error: err.message });
  }
});

// Private: delete (owner only)
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    if (!validId(req.params.id)) return res.status(400).send({ message: "Invalid id" });
    const result = await req.db
      .collection("issues")
      .deleteOne({ _id: new ObjectId(req.params.id), email: req.user.email });
    if (!result.deletedCount) return res.status(403).send({ message: "Not allowed" });
    res.send(result);
  } catch (err) {
    res.status(500).send({ message: "Failed to delete issue", error: err.message });
  }
});

module.exports = router;