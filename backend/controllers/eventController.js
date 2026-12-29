import mongoose from "mongoose";
import Event from "../models/Event.js";
import Registration from "../models/Registration.js";
import { asyncHandler, AppError, paginate } from "../utils/helpers.js";

// GET /api/events
// Public sees only published events. Admins can pass ?admin=true to see all.
export const listEvents = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const { category, eventType, search, status, sort } = req.query;

  const isAdminView = req.user?.role === "admin" && (req.query.admin === "true" || status);
  const filter = {};
  if (isAdminView) {
    if (status) filter.status = status;
  } else {
    filter.status = "published";
  }
  if (category) filter.category = category;
  if (eventType) filter.eventType = eventType;
  if (search) filter.title = new RegExp(search, "i");

  const sortMap = {
    startDate: { startDate: 1 },
    "-startDate": { startDate: -1 },
    "-createdAt": { createdAt: -1 },
    price: { price: 1 },
  };
  const sortBy = sortMap[sort] || (isAdminView ? { createdAt: -1 } : { startDate: 1 });

  const [data, total] = await Promise.all([
    Event.find(filter).sort(sortBy).skip(skip).limit(limit),
    Event.countDocuments(filter),
  ]);

  res.json({ success: true, data, total, page, totalPages: Math.ceil(total / limit) });
});

// GET /api/events/:id   (id may be a Mongo _id or a slug)
export const getEvent = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const query = mongoose.isValidObjectId(id) ? { _id: id } : { slug: id };
  const event = await Event.findOne(query);
  if (!event) throw new AppError("Event not found.", 404);
  res.json({ success: true, data: event });
});

// POST /api/events  (admin)
export const createEvent = asyncHandler(async (req, res) => {
  const event = await Event.create({ ...req.body, createdBy: req.user._id });
  res.status(201).json({ success: true, data: event });
});

// PUT /api/events/:id  (admin)
export const updateEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new AppError("Event not found.", 404);

  // Protect counters from direct client edits.
  delete req.body.registeredCount;
  delete req.body.slug;

  Object.assign(event, req.body);
  await event.save(); // runs slug + validators
  res.json({ success: true, data: event });
});

// DELETE /api/events/:id  (admin)
export const deleteEvent = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new AppError("Event not found.", 404);

  await Registration.deleteMany({ event: event._id });
  await event.deleteOne();
  res.json({ success: true, message: "Event and its registrations deleted." });
});

// PATCH /api/events/:id/publish  (admin) — toggle published/draft
export const togglePublish = asyncHandler(async (req, res) => {
  const event = await Event.findById(req.params.id);
  if (!event) throw new AppError("Event not found.", 404);

  event.status = event.status === "published" ? "draft" : "published";
  await event.save();
  res.json({ success: true, data: event });
});
