import { Router } from "express";
import {
  createRegistration, myRegistrations, getRegistration, getTicket,
  cancelRegistration, listRegistrations, updateStatus, checkIn,
} from "../controllers/registrationController.js";
import { protect, admin } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { registrationRules } from "../validators/eventValidators.js";

const router = Router();

router.use(protect);

// Specific routes first
router.get("/my-registrations", myRegistrations);
router.get("/", admin, listRegistrations);
router.post("/", registrationRules, validate, createRegistration);

// Admin actions on a registration
router.patch("/:id/status", admin, updateStatus);
router.post("/:id/check-in", admin, checkIn);

// Owner or admin
router.get("/:id/ticket", getTicket);
router.patch("/:id/cancel", cancelRegistration);
router.get("/:id", getRegistration);

export default router;
