const jwt = require("jsonwebtoken");
const User = require("../models/User");

// Protect routes: verify the JWT and make the logged-in user
// available to the next handler as req.user
const protect = async (req, res, next) => {
  try {
    // Expect the header: Authorization: Bearer <token>
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json({ error: "Not authorized, no token" });
    }

    // Take the token part after "Bearer "
    const token = authHeader.split(" ")[1];

    // Verify the token using the same secret used at login.
    // Throws if the token is invalid or expired.
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Load the user from MongoDB using the id stored in the token.
    // select("-password") excludes the password hash from the result.
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res
        .status(401)
        .json({ error: "Not authorized, user not found" });
    }

    // Attach the user to the request so later handlers can use
    // req.user._id, req.user.role, etc.
    req.user = user;
    next();
  } catch (error) {
    // jwt.verify throws for invalid/expired tokens; any other
    // failure (e.g. a database error) lands here too.
    return res
      .status(401)
      .json({ error: "Not authorized, token invalid or expired" });
  }
};

module.exports = protect;
