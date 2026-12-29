// Shared domain constants for the EventHub frontend.

export const EVENT_CATEGORIES = [
  "College Festival",
  "Technical Event",
  "Hackathon",
  "Workshop",
  "Seminar",
  "Webinar",
  "Cultural Event",
  "Sports Event",
  "Competition",
  "Conference",
];

export const EVENT_TYPES = ["Online", "Offline", "Hybrid"];

export const EVENT_STATUS = {
  DRAFT: "draft",
  PUBLISHED: "published",
  CANCELLED: "cancelled",
  COMPLETED: "completed",
};

export const REGISTRATION_STATUS = {
  CONFIRMED: "confirmed",
  PENDING: "pending",
  APPROVED: "approved",
  REJECTED: "rejected",
  CANCELLED: "cancelled",
  WAITLISTED: "waitlisted",
};

export const ROLES = {
  USER: "user",
  ADMIN: "admin",
};

export const PAGE_SIZE = 9;
