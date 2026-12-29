import { Router } from "express";
import { rateLimit } from "express-rate-limit";
import { register, login, logout, me, forgotPassword, resetPassword } from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";
import { registerRules, loginRules, forgotRules, resetRules } from "../validators/authValidators.js";

const router = Router();

// Throttle auth attempts to slow brute-force / abuse.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many attempts. Please try again later." },
});

router.post("/register", authLimiter, registerRules, validate, register);
router.post("/login", authLimiter, loginRules, validate, login);
router.post("/logout", logout);
router.get("/me", protect, me);
router.post("/forgot-password", authLimiter, forgotRules, validate, forgotPassword);
router.post("/reset-password", authLimiter, resetRules, validate, resetPassword);

export default router;
