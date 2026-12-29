import { Router } from "express";
import {
  listEvents, getEvent, createEvent, updateEvent, deleteEvent, togglePublish,
} from "../controllers/eventController.js";
import { protect, admin, optionalAuth } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { eventRules } from "../validators/eventValidators.js";

const router = Router();

// Public (optionalAuth lets admins see drafts via ?admin=true)
router.get("/", optionalAuth, listEvents);
router.get("/:id", getEvent);

// Admin
router.post("/", protect, admin, eventRules, validate, createEvent);
router.put("/:id", protect, admin, updateEvent);
router.delete("/:id", protect, admin, deleteEvent);
router.patch("/:id/publish", protect, admin, togglePublish);

export default router;
