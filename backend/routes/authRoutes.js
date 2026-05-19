import express from "express";
import rateLimit from "express-rate-limit";
import { body } from "express-validator";

import {
  login,
  register,
  me,
  changePassword,
  updateMe,
} from "../controllers/authController.js";
import { protect, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

// Tighter rate-limit on login to deter brute force
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many login attempts. Try again later." },
});

router.post(
  "/login",
  loginLimiter,
  [
    body("email").isEmail().withMessage("Valid email required"),
    body("password").isString().notEmpty().withMessage("Password required"),
  ],
  validate,
  login
);

router.post(
  "/register",
  protect,
  requireRole("admin"),
  [
    body("name").isString().trim().notEmpty(),
    body("email").isEmail(),
    body("password").isLength({ min: 6 }).withMessage("Password must be 6+ chars"),
    body("role").optional().isIn(["admin", "hospital", "staff"]),
    body("bloodType")
      .optional({ nullable: true })
      .isIn(["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"]),
  ],
  validate,
  register
);

router.get("/me", protect, me);
router.patch("/me", protect, updateMe);

router.post(
  "/change-password",
  protect,
  [
    body("oldPassword").isString().notEmpty(),
    body("newPassword").isLength({ min: 6 }).withMessage("New password must be 6+ chars"),
  ],
  validate,
  changePassword
);

export default router;
