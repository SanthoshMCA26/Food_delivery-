/**
 * Authorization middleware that restricts access to admin users only.
 * Must be placed AFTER the `auth` middleware so req.user is populated.
 */
const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res
      .status(403)
      .json({ message: "Forbidden. Admin access is required." });
  }
  next();
};

module.exports = adminOnly;
