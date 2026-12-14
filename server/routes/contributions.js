const router = require("express").Router();
const verifyToken = require("../middleware/verifyToken");

// Private: create contribution
router.post("/", verifyToken, async (req, res) => {
  try {
    const { issueId, issueTitle, category, amount, name, phone, address, additionalInfo, photoURL } = req.body;
    const numAmount = Number(amount);
    if (!issueId || isNaN(numAmount) || numAmount <= 0 || !name || !phone || !address) {
      return res.status(400).send({ message: "Invalid or missing required fields" });
    }
    const doc = {
      issueId,
      issueTitle,
      category,
      amount: numAmount,
      name,
      email: req.user.email,
      photoURL: photoURL || "",
      phone,
      address,
      additionalInfo: additionalInfo || "",
      date: new Date().toISOString(),
    };
    const result = await req.db.collection("contributions").insertOne(doc);
    res.send(result);
  } catch (err) {
    res.status(500).send({ message: "Failed to create contribution", error: err.message });
  }
});

// Private: contributors of a specific issue
router.get("/issue/:issueId", verifyToken, async (req, res) => {
  try {
    const list = await req.db
      .collection("contributions")
      .find({ issueId: req.params.issueId })
      .sort({ date: -1 })
      .toArray();
    res.send(list);
  } catch (err) {
    res.status(500).send({ message: "Failed to fetch contributors", error: err.message });
  }
});

// Private: my contributions
router.get("/my", verifyToken, async (req, res) => {
  try {
    const list = await req.db
      .collection("contributions")
      .find({ email: req.user.email })
      .sort({ date: -1 })
      .toArray();
    res.send(list);
  } catch (err) {
    res.status(500).send({ message: "Failed to fetch contributions", error: err.message });
  }
});

module.exports = router;