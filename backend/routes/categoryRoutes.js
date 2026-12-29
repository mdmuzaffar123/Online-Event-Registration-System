import { Router } from "express";
import {
  listCategories, createCategory, updateCategory, deleteCategory,
} from "../controllers/categoryController.js";
import { protect, admin } from "../middleware/auth.js";

const router = Router();

router.get("/", listCategories);
router.post("/", protect, admin, createCategory);
router.put("/:id", protect, admin, updateCategory);
router.delete("/:id", protect, admin, deleteCategory);

export default router;
