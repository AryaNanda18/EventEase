// Role-based authorization. Use AFTER protect, which sets req.user.
// Example: router.post("/", protect, authorize("organizer"), handler)
const authorize = (...roles) => {
  return (req, res, next) => {
    // protect did not run, or did not find a user
    if (!req.user) {
      return res.status(401).json({ error: "Not authorized" });
    }

    // The user's role is not one of the allowed roles
    if (!roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ error: "Access denied: insufficient permissions" });
    }

    next();
  };
};

module.exports = authorize;
