import Registration from "../models/Registration.js";
import Event from "../models/Event.js";
import Notification from "../models/Notification.js";
import { asyncHandler, AppError, paginate } from "../utils/helpers.js";
import { generateTicketQR } from "../utils/ticket.js";
import { sendEmail, registrationEmailTemplate } from "../utils/email.js";

const holdsSeat = (status) => ["confirmed", "approved"].includes(status);

// POST /api/registrations   { eventId, ticketCount }
export const createRegistration = asyncHandler(async (req, res) => {
  const { eventId, ticketCount = 1 } = req.body;
  const tickets = Math.max(Number(ticketCount) || 1, 1);

  const event = await Event.findById(eventId);
  if (!event) throw new AppError("Event not found.", 404);
  if (event.status !== "published") throw new AppError("This event is not open for registration.", 400);

  const now = new Date();
  if (event.registrationStart && event.registrationStart > now) throw new AppError("Registration has not opened yet.", 400);
  if (event.registrationDeadline && event.registrationDeadline < now) throw new AppError("Registration deadline has passed.", 400);

  // Reject duplicates up front (also enforced by a unique index).
  const existing = await Registration.findOne({ user: req.user._id, event: event._id });
  if (existing && existing.registrationStatus !== "cancelled") {
    throw new AppError("You are already registered for this event.", 409);
  }

  // Atomically reserve seats; returns null if that would exceed capacity (prevents overbooking).
  const reserved = await Event.findOneAndUpdate(
    { _id: event._id, $expr: { $lte: [{ $add: ["$registeredCount", tickets] }, "$capacity"] } },
    { $inc: { registeredCount: tickets } },
    { returnDocument: "after" }
  );
  const status = reserved ? "confirmed" : "waitlisted";

  let registration;
  try {
    // Reuse a previously cancelled registration row if present (unique index on user+event).
    if (existing) {
      existing.registrationStatus = status;
      existing.ticketCount = tickets;
      existing.paymentStatus = event.price > 0 ? "pending" : "not_required";
      existing.registeredAt = new Date();
      registration = existing;
    } else {
      registration = new Registration({
        user: req.user._id,
        event: event._id,
        ticketCount: tickets,
        registrationStatus: status,
        paymentStatus: event.price > 0 ? "pending" : "not_required",
      });
    }
    await registration.validate(); // runs pre('validate') to populate ids before QR
    registration.qrCode = await generateTicketQR(registration);
    await registration.save();
  } catch (err) {
    // Roll back the seat reservation if saving the registration failed.
    if (reserved) await Event.findByIdAndUpdate(event._id, { $inc: { registeredCount: -tickets } });
    throw err;
  }

  // Fire-and-forget side effects.
  Notification.create({
    user: req.user._id,
    title: status === "waitlisted" ? "Added to waitlist" : "Registration confirmed",
    message: `Your registration for "${event.title}" is ${status}.`,
    type: status === "waitlisted" ? "info" : "confirmation",
  }).catch(() => {});

  sendEmail({
    to: req.user.email,
    subject: `EventHub — registration ${status}`,
    html: registrationEmailTemplate({ name: req.user.name, eventTitle: event.title, ticketCode: registration.ticketCode, status }),
  }).catch(() => {});

  res.status(201).json({ success: true, data: registration });
});

// GET /api/registrations/my-registrations
export const myRegistrations = asyncHandler(async (req, res) => {
  const data = await Registration.find({ user: req.user._id })
    .populate("event", "title slug startDate endDate location eventType category banner")
    .sort({ createdAt: -1 });
  res.json({ success: true, data });
});

// GET /api/registrations/:id
export const getRegistration = asyncHandler(async (req, res) => {
  const reg = await Registration.findById(req.params.id)
    .populate("event")
    .populate("user", "name email phone college");
  if (!reg) throw new AppError("Registration not found.", 404);
  if (req.user.role !== "admin" && String(reg.user._id) !== String(req.user._id)) {
    throw new AppError("Not authorized to view this registration.", 403);
  }
  res.json({ success: true, data: reg });
});

// GET /api/registrations/:id/ticket
export const getTicket = asyncHandler(async (req, res) => {
  const reg = await Registration.findById(req.params.id)
    .populate("event", "title startDate location eventType category")
    .populate("user", "name email");
  if (!reg) throw new AppError("Registration not found.", 404);
  if (req.user.role !== "admin" && String(reg.user._id) !== String(req.user._id)) {
    throw new AppError("Not authorized to download this ticket.", 403);
  }
  if (!holdsSeat(reg.registrationStatus)) {
    throw new AppError("A ticket is only available for confirmed registrations.", 400);
  }
  res.json({
    success: true,
    data: {
      registrationId: reg.registrationId,
      ticketCode: reg.ticketCode,
      qrCode: reg.qrCode,
      status: reg.registrationStatus,
      participant: reg.user,
      event: reg.event,
    },
  });
});

// PATCH /api/registrations/:id/cancel
export const cancelRegistration = asyncHandler(async (req, res) => {
  const reg = await Registration.findById(req.params.id).populate("event", "title");
  if (!reg) throw new AppError("Registration not found.", 404);
  if (req.user.role !== "admin" && String(reg.user) !== String(req.user._id)) {
    throw new AppError("Not authorized to cancel this registration.", 403);
  }
  if (reg.registrationStatus === "cancelled") throw new AppError("Registration is already cancelled.", 400);

  const freed = holdsSeat(reg.registrationStatus);
  reg.registrationStatus = "cancelled";
  await reg.save();

  if (freed) {
    await Event.findByIdAndUpdate(reg.event._id, { $inc: { registeredCount: -reg.ticketCount } });
  }

  Notification.create({
    user: reg.user,
    title: "Registration cancelled",
    message: `Your registration for "${reg.event?.title}" has been cancelled.`,
    type: "cancellation",
  }).catch(() => {});

  res.json({ success: true, data: reg });
});

// GET /api/registrations  (admin)
export const listRegistrations = asyncHandler(async (req, res) => {
  const { page, limit, skip } = paginate(req.query);
  const filter = {};
  if (req.query.event) filter.event = req.query.event;
  if (req.query.status) filter.registrationStatus = req.query.status;

  const [data, total] = await Promise.all([
    Registration.find(filter)
      .populate("event", "title startDate category")
      .populate("user", "name email phone college")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Registration.countDocuments(filter),
  ]);
  res.json({ success: true, data, total, page, totalPages: Math.ceil(total / limit) });
});

// PATCH /api/registrations/:id/status  (admin)   { status }
export const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const valid = ["pending", "confirmed", "approved", "rejected", "cancelled", "waitlisted"];
  if (!valid.includes(status)) throw new AppError("Invalid status.", 400);

  const reg = await Registration.findById(req.params.id);
  if (!reg) throw new AppError("Registration not found.", 404);

  const wasHolding = holdsSeat(reg.registrationStatus);
  const willHold = holdsSeat(status);

  // Adjust the event seat count by the net change in held seats.
  if (wasHolding && !willHold) {
    await Event.findByIdAndUpdate(reg.event, { $inc: { registeredCount: -reg.ticketCount } });
  } else if (!wasHolding && willHold) {
    await Event.findByIdAndUpdate(reg.event, { $inc: { registeredCount: reg.ticketCount } });
  }

  reg.registrationStatus = status;
  await reg.save();

  Notification.create({
    user: reg.user,
    title: "Registration updated",
    message: `Your registration status is now "${status}".`,
    type: "update",
  }).catch(() => {});

  res.json({ success: true, data: reg });
});

// POST /api/registrations/:id/check-in  (admin)
export const checkIn = asyncHandler(async (req, res) => {
  const reg = await Registration.findById(req.params.id);
  if (!reg) throw new AppError("Registration not found.", 404);
  if (!holdsSeat(reg.registrationStatus)) throw new AppError("Only confirmed registrations can check in.", 400);
  if (reg.checkedIn) throw new AppError("This ticket has already been checked in.", 409);

  reg.checkedIn = true;
  reg.checkedInAt = new Date();
  await reg.save();
  res.json({ success: true, data: reg });
});
