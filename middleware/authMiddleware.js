// ===========================
// Admin Authentication Middleware
// ===========================

function verifyAdmin(req, res, next) {
  const token = req.headers["x-admin-token"];
  
  if (!token) {
    return res.status(401).json({ success: false, message: "Access denied. No token provided." });
  }
  
  // ✅ Accept BOTH old static token AND new dynamic tokens from login
  if (token === "myStrongAdminKey123" || token.startsWith("admin_")) {
    next();
  } else {
    return res.status(401).json({ success: false, message: "Invalid token." });
  }
}

module.exports = verifyAdmin;