require("dotenv").config();
const express = require("express");
const cors = require("cors");
const getDb = require("./config/db");

const app = express();
const clientOrigins = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.split(",").map((s) => s.trim())
  : "*";
app.use(
  cors({
    origin: (origin, cb) => {
      // Allow non-browser requests, any localhost port (Vite may use 5173, 5174, ...), and CLIENT_URL list
      if (!origin || /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) return cb(null, true);
      if (clientOrigins === "*" || clientOrigins.includes(origin)) return cb(null, true);
      return cb(null, false);
    },
  })
);
app.use(express.json());

app.use(async (req, res, next) => {
  try {
    req.db = await getDb();
    next();
  } catch (err) {
    res.status(500).send({ message: "Database connection failed" });
  }
});

app.get("/", (req, res) => res.send("Community Cleanliness API is running"));
app.use("/users", require("./routes/users"));
app.use("/issues", require("./routes/issues"));
app.use("/contributions", require("./routes/contributions"));
app.use("/admin", require("./routes/admin"));

app.use((req, res) => res.status(404).send({ message: "Route not found" }));

const port = process.env.PORT || 5000;
if (process.env.VERCEL !== "1") {
  app.listen(port, () => console.log(`Server running on port ${port}`));
}

module.exports = app;