import Category from "../models/Category.js";
import { asyncHandler, AppError } from "../utils/helpers.js";

// GET /api/categories
export const listCategories = asyncHandler(async (_req, res) => {
  const data = await Category.find().sort({ name: 1 });
  res.json({ success: true, data });
});

// POST /api/categories  (admin)
export const createCategory = asyncHandler(async (req, res) => {
  const { name, description, image, status } = req.body;
  const category = await Category.create({ name, description, image, status });
  res.status(201).json({ success: true, data: category });
});

// PUT /api/categories/:id  (admin)
export const updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!category) throw new AppError("Category not found.", 404);
  res.json({ success: true, data: category });
});

// DELETE /api/categories/:id  (admin)
export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) throw new AppError("Category not found.", 404);
  res.json({ success: true, message: "Category deleted." });
});
