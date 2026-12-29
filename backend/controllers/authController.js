import crypto from "crypto";
import User from "../models/User.js";
import PasswordResetToken from "../models/PasswordResetToken.js";
import { asyncHandler, AppError, sendTokenResponse } from "../utils/helpers.js";
import { sendEmail } from "../utils/email.js";

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const { name, email, phone, college, department, year, password } = req.body;

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) throw new AppError("An account with this email already exists.", 409);

  const user = await User.create({ name, email, phone, college, department, year, password });
  sendTokenResponse(res, user, 201);
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user || !(await user.matchPassword(password))) {
    throw new AppError("Invalid email or password.", 401);
  }
  if (user.isBlocked) throw new AppError("Your account has been blocked.", 403);

  sendTokenResponse(res, user, 200);
});

// POST /api/auth/logout
export const logout = asyncHandler(async (_req, res) => {
  res.clearCookie("token");
  res.json({ success: true, message: "Logged out." });
});

// GET /api/auth/me
export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

// POST /api/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  // Always respond success so we don't leak which emails exist.
  if (user) {
    const rawToken = crypto.randomBytes(32).toString("hex");
    const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
    await PasswordResetToken.deleteMany({ user: user._id });
    await PasswordResetToken.create({
      user: user._id,
      tokenHash,
      expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
    });

    const resetUrl = `${process.env.CLIENT_URL}/reset-password/${rawToken}`;
    await sendEmail({
      to: user.email,
      subject: "Reset your EventHub password",
      html: `<p>Reset your password using the link below (valid 1 hour):</p>
             <p><a href="${resetUrl}">${resetUrl}</a></p>`,
      text: `Reset your password: ${resetUrl}`,
    });
  }

  res.json({ success: true, message: "If an account exists, a reset link has been sent." });
});

// POST /api/auth/reset-password
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!token || !password) throw new AppError("Token and new password are required.", 400);

  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const record = await PasswordResetToken.findOne({ tokenHash, expiresAt: { $gt: new Date() } });
  if (!record) throw new AppError("Invalid or expired reset token.", 400);

  const user = await User.findById(record.user);
  if (!user) throw new AppError("User not found.", 404);

  user.password = password;
  await user.save();
  await PasswordResetToken.deleteMany({ user: user._id });

  res.json({ success: true, message: "Password has been reset. You can now log in." });
});
