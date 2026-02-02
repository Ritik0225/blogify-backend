// middlewares/auth.middleware.js
import { verifyToken } from "../services/auth.services.js";
import { User } from "../models/user.model.js";

// Strict authentication - blocks if no token
export const authMiddleware = async (req, res, next) => {
  try {
    const token = req.cookies.token;
    if (!token) {
      return res.status(401).json({ message: "Authentication required" });
    }
    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId).select("-password");
    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }
    req.user = user;
    next();
  } catch (error) {
    console.error("Authentication error:", error);

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Invalid token" });
    }

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expired" });
    }

    return res.status(500).json({ message: "Internal server error" });
  }
};

// Optional authentication - doesn't block, just adds user if logged in
export const optionalAuth = async (req, res, next) => {
  // Safety check
  if (!req || !res || !next) {
    console.error("optionalAuth: Invalid parameters");
    return next ? next() : undefined;
  }

  try {
    const token = req.cookies?.token;

    if (!token) {
      req.user = null;
      return next();
    }

    const decoded = verifyToken(token);
    const user = await User.findById(decoded.userId).select("-password");

    req.user = user || null;
    next();
  } catch (error) {
    console.error("Optional auth error:", error);
    // Silently fail and continue without user
    req.user = null;
    next();
  }
};
