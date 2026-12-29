import jwt from "jsonwebtoken";

// Wrap async route handlers so rejected promises reach the error middleware.
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

// Operational error with an HTTP status code.
export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
  }
}

export function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

// Set the JWT as an HTTP-only cookie and return it in the body too.
export function sendTokenResponse(res, user, statusCode = 200) {
  const token = signToken(user._id);
  const days = Number(process.env.COOKIE_EXPIRES_DAYS || 7);
  const isProd = process.env.NODE_ENV === "production";
  res.cookie("token", token, {
    httpOnly: true,
    // In production the frontend (e.g. Vercel) and backend (Render) are on
    // different domains, so the auth cookie must be SameSite=None + Secure.
    secure: isProd,
    sameSite: isProd ? "none" : "lax",
    maxAge: days * 24 * 60 * 60 * 1000,
  });
  const safe = user.toJSON ? user.toJSON() : user;
  res.status(statusCode).json({ success: true, token, user: safe });
}

export function paginate(query) {
  const page = Math.max(Number(query.page) || 1, 1);
  const limit = Math.min(Math.max(Number(query.limit) || 10, 1), 200);
  return { page, limit, skip: (page - 1) * limit };
}
