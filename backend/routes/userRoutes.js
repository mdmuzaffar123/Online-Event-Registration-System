import { Router } from "express";
import {
  getProfile, updateProfile, changePassword, listUsers, setRole, setStatus,
} from "../controllers/userController.js";
import { protect, admin } from "../middleware/auth.js";

const router = Router();

router.use(protect);

router.get("/profile", getProfile);
router.put("/profile", updateProfile);
router.put("/change-password", changePassword);

// Admin
router.get("/", admin, listUsers);
router.put("/:id/role", admin, setRole);
router.put("/:id/status", admin, setStatus);

export default router;
