import User from "../models/User.js";
import Event from "../models/Event.js";
import Registration from "../models/Registration.js";
import { asyncHandler } from "../utils/helpers.js";

// GET /api/dashboard/admin-stats  (admin)
export const adminStats = asyncHandler(async (_req, res) => {
  const now = new Date();
  const [totalUsers, totalEvents, totalRegistrations, upcomingEvents, completedEvents, cancelledEvents] =
    await Promise.all([
      User.countDocuments(),
      Event.countDocuments(),
      Registration.countDocuments({ registrationStatus: { $ne: "cancelled" } }),
      Event.countDocuments({ status: "published", startDate: { $gte: now } }),
      Event.countDocuments({ status: "completed" }),
      Event.countDocuments({ status: "cancelled" }),
    ]);

  res.json({
    success: true,
    data: { totalUsers, totalEvents, totalRegistrations, upcomingEvents, completedEvents, cancelledEvents },
  });
});

// GET /api/dashboard/user-stats
export const userStats = asyncHandler(async (req, res) => {
  const now = new Date();
  const regs = await Registration.find({ user: req.user._id }).populate("event", "startDate");

  const totalRegistrations = regs.filter((r) => r.registrationStatus !== "cancelled").length;
  const cancelledRegistrations = regs.filter((r) => r.registrationStatus === "cancelled").length;
  const upcomingEvents = regs.filter(
    (r) => r.registrationStatus !== "cancelled" && r.event?.startDate && r.event.startDate >= now
  ).length;
  const completedEvents = regs.filter(
    (r) => r.registrationStatus !== "cancelled" && r.event?.startDate && r.event.startDate < now
  ).length;

  res.json({ success: true, data: { totalRegistrations, upcomingEvents, completedEvents, cancelledRegistrations } });
});

// GET /api/dashboard/registration-analytics  (admin)
export const registrationAnalytics = asyncHandler(async (_req, res) => {
  // Last 6 months of registration counts
  const since = new Date();
  since.setMonth(since.getMonth() - 5);
  since.setDate(1);
  since.setHours(0, 0, 0, 0);

  const growthAgg = await Registration.aggregate([
    { $match: { createdAt: { $gte: since } } },
    { $group: { _id: { y: { $year: "$createdAt" }, m: { $month: "$createdAt" } }, count: { $sum: 1 } } },
    { $sort: { "_id.y": 1, "_id.m": 1 } },
  ]);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const registrationGrowth = growthAgg.map((g) => ({ label: `${months[g._id.m - 1]}`, count: g.count }));

  // Top events by registration count
  const popAgg = await Registration.aggregate([
    { $match: { registrationStatus: { $ne: "cancelled" } } },
    { $group: { _id: "$event", registrations: { $sum: 1 } } },
    { $sort: { registrations: -1 } },
    { $limit: 7 },
    { $lookup: { from: "events", localField: "_id", foreignField: "_id", as: "event" } },
    { $unwind: "$event" },
    { $project: { _id: 0, title: "$event.title", registrations: 1 } },
  ]);

  // Category distribution (by event count)
  const catAgg = await Event.aggregate([
    { $group: { _id: "$category", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
    { $project: { _id: 0, category: "$_id", count: 1 } },
  ]);

  // Registration status breakdown
  const statusAgg = await Registration.aggregate([
    { $group: { _id: "$registrationStatus", count: { $sum: 1 } } },
    { $project: { _id: 0, status: "$_id", count: 1 } },
  ]);

  res.json({
    success: true,
    data: {
      registrationGrowth,
      eventPopularity: popAgg,
      categoryDistribution: catAgg,
      statusDistribution: statusAgg,
    },
  });
});
