const { getAuth } = require("../config/firebaseAdmin");

module.exports = async function verifyToken(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).send({ message: "Unauthorized access" });
  }
  try {
    const token = header.split(" ")[1];
    const decoded = await getAuth().verifyIdToken(token);
    req.user = { email: decoded.email, uid: decoded.uid };
    next();
  } catch (err) {
    console.error("verifyToken failed:", err.message);
    return res.status(401).send({ message: "Invalid or expired token" });
  }
};