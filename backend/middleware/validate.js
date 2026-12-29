import { validationResult } from "express-validator";

// Runs after express-validator chains; returns 400 with the first messages.
export function validate(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array().map((e) => e.msg).join(", "),
      errors: errors.array(),
    });
  }
  next();
}
