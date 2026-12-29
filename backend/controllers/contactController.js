import ContactMessage from "../models/ContactMessage.js";
import { asyncHandler, AppError, paginate } from "../utils/helpers.js";

// POST /api/contact
export const sendMessage = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  const doc = await ContactMessage.create({ name, email, subject, message });
  res.status(201).json({ success: true, data: doc, message: "Message received." });
});

// GET /api/contact  (admin)
export const listMessages = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const [data, total] = await Promise.all([
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    ContactMessage.countDocuments(filter),
  ]);
  res.json({ success: true, data, total, page, totalPages: Math.ceil(total / limit) });
});

// PATCH /api/contact/:id/status  (admin)
export const setMessageStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!["pending", "resolved"].includes(status)) throw new AppError("Invalid status.", 400);
  const doc = await ContactMessage.findByIdAndUpdate(req.params.id, { status }, { returnDocument: "after" });
  if (!doc) throw new AppError("Message not found.", 404);
  res.json({ success: true, data: doc });
});
