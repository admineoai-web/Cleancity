const isAdminEmail = (email = "") =>
  (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
    .includes(email.toLowerCase());

function verifyAdmin(req, res, next) {
  if (!req.user || !isAdminEmail(req.user.email)) {
    return res.status(403).send({ message: "Admin access only" });
  }
  next();
}

verifyAdmin.isAdminEmail = isAdminEmail;
module.exports = verifyAdmin;