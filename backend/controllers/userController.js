import User from "../models/User.js";
import { asyncHandler, AppError, paginate } from "../utils/helpers.js";

// GET /api/users/profile
export const getProfile = asyncHandler(async (req, res) => {
  res.json({ success: true, data: req.user });
});

// PUT /api/users/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const allowed = ["name", "phone", "college", "department", "year", "profileImage"];
  const updates = {};
  for (const key of allowed) if (key in req.body) updates[key] = req.body[key];

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    returnDocument: "after",
    runValidators: true,
  });
  res.json({ success: true, data: user });
});

// PUT /api/users/change-password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!currentPassword || !newPassword) throw new AppError("Both current and new password are required.", 400);
  if (newPassword.length < 6) throw new AppError("New password must be at least 6 characters.", 400);

  const user = await User.findById(req.user._id).select("+password");
  if (!(await user.matchPassword(currentPassword))) {
    throw new AppError("Current password is incorrect.", 401);
  }
  user.password = newPassword;
  await user.save();
  res.json({ success: true, message: "Password updated." });
});

// GET /api/users  (admin)
export const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = {};
  if (req.query.search) {
    const rx = new RegExp(req.query.search, "i");
    filter.$or = [{ name: rx }, { email: rx }, { college: rx }];
  }
  if (req.query.role) filter.role = req.query.role;

  const [data, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);
  res.json({ success: true, data, total, page, totalPages: Math.ceil(total / limit) });
});

// PUT /api/users/:id/role  (admin)
export const setRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  if (!["user", "admin"].includes(role)) throw new AppError("Invalid role.", 400);
  if (req.params.id === String(req.user._id)) throw new AppError("You cannot change your own role.", 400);

  const user = await User.findByIdAndUpdate(req.params.id, { role }, { returnDocument: "after" });
  if (!user) throw new AppError("User not found.", 404);
  res.json({ success: true, data: user });
});

// PUT /api/users/:id/status  (admin)
export const setStatus = asyncHandler(async (req, res) => {
  const { isBlocked } = req.body;
  if (req.params.id === String(req.user._id)) throw new AppError("You cannot block yourself.", 400);

  const user = await User.findByIdAndUpdate(req.params.id, { isBlocked: !!isBlocked }, { returnDocument: "after" });
  if (!user) throw new AppError("User not found.", 404);
  res.json({ success: true, data: user });
});
