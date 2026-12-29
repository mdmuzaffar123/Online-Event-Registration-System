import { body } from "express-validator";

export const eventRules = [
  body("title").trim().notEmpty().withMessage("Title is required"),
  body("category").trim().notEmpty().withMessage("Category is required"),
  body("startDate").notEmpty().withMessage("Start date is required").isISO8601().withMessage("Invalid start date"),
  body("eventType").optional().isIn(["Online", "Offline", "Hybrid"]).withMessage("Invalid event type"),
  body("capacity").optional().isInt({ min: 1 }).withMessage("Capacity must be at least 1"),
  body("price").optional().isFloat({ min: 0 }).withMessage("Price cannot be negative"),
  body("status").optional().isIn(["draft", "published", "cancelled", "completed"]).withMessage("Invalid status"),
];

export const registrationRules = [
  body("eventId").notEmpty().withMessage("eventId is required").isMongoId().withMessage("Invalid event id"),
  body("ticketCount").optional().isInt({ min: 1 }).withMessage("Ticket count must be at least 1"),
];

export const contactRules = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").trim().isEmail().withMessage("Valid email is required"),
  body("subject").trim().notEmpty().withMessage("Subject is required"),
  body("message").trim().isLength({ min: 10 }).withMessage("Message must be at least 10 characters"),
];
