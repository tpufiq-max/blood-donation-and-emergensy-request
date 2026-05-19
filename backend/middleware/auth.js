import User from "../models/userModel.js";
import { verifyToken } from "../utils/jwt.js";
import { ApiError } from "../utils/ApiError.js";

/**
 * protect: verifies JWT and attaches the user to req.user.
 */
export const protect = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;

    if (!token) throw new ApiError(401, "No token provided");

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch {
      throw new ApiError(401, "Invalid or expired token");
    }

    const user = await User.findById(decoded.id);
    if (!user || !user.isActive) throw new ApiError(401, "User not found or disabled");

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

/**
 * requireRole('admin', 'hospital'): only those roles may pass.
 */
export const requireRole = (...allowed) => (req, res, next) => {
  if (!req.user) return next(new ApiError(401, "Not authenticated"));
  if (!allowed.includes(req.user.role)) {
    return next(new ApiError(403, "Forbidden: insufficient permissions"));
  }
  next();
};
