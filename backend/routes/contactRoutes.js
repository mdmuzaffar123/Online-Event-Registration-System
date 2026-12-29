import { Router } from "express";
import { sendMessage, listMessages, setMessageStatus } from "../controllers/contactController.js";
import { protect, admin } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { contactRules } from "../validators/eventValidators.js";

const router = Router();

router.post("/", contactRules, validate, sendMessage);
router.get("/", protect, admin, listMessages);
router.patch("/:id/status", protect, admin, setMessageStatus);

export default router;
