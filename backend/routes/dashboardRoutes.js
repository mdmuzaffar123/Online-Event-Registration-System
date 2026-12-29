import { Router } from "express";
import { adminStats, userStats, registrationAnalytics } from "../controllers/dashboardController.js";
import { protect, admin } from "../middleware/auth.js";

const router = Router();

router.use(protect);

router.get("/admin-stats", admin, adminStats);
router.get("/user-stats", userStats);
router.get("/registration-analytics", admin, registrationAnalytics);

export default router;
