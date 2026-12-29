import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { asyncHandler, AppError } from "../utils/helpers.js";

function extractToken(req) {
  if (req.cookies?.token) return req.cookies.token;
  const header = req.headers.authorization;
  if (header?.startsWith("Bearer ")) return header.split(" ")[1];
  return null;
}

// Require a valid, non-blocked user.
export const protect = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) throw new AppError("Not authenticated. Please log in.", 401);

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new AppError("Invalid or expired session. Please log in again.", 401);
  }

  const user = await User.findById(decoded.id);
  if (!user) throw new AppError("User no longer exists.", 401);
  if (user.isBlocked) throw new AppError("Your account has been blocked.", 403);

  req.user = user;
  next();
});

// Attach the user if a valid token is present, but never block the request.
export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (user && !user.isBlocked) req.user = user;
    } catch {
      /* ignore — treat as guest */
    }
  }
  next();
});

export const admin = (req, _res, next) => {
  if (req.user?.role !== "admin") {
    return next(new AppError("Admin access required.", 403));
  }
  next();
};
