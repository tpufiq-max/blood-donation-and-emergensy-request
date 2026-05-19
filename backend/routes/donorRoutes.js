import express from "express";
import { body, param } from "express-validator";

import {
  getDonors,
  addDonor,
  updateDonor,
  deleteDonor,
  updateDonorStatus,
  logDonation,
} from "../controllers/donorController.js";
import { protect, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

router.use(protect);

router.get("/", getDonors);

router.post(
  "/",
  [
    body("name").isString().trim().notEmpty(),
    body("bloodGroup").isIn(BLOOD_GROUPS),
    body("phone").isString().trim().notEmpty(),
    body("email").optional({ nullable: true }).isEmail().withMessage("Invalid email"),
    body("age").optional({ nullable: true }).isInt({ min: 16, max: 100 }),
  ],
  validate,
  addDonor
);

router.put(
  "/:id",
  [param("id").isMongoId()],
  validate,
  updateDonor
);

router.delete(
  "/:id",
  requireRole("admin"),
  [param("id").isMongoId()],
  validate,
  deleteDonor
);

router.put(
  "/:id/status",
  [
    param("id").isMongoId(),
    body("status").isIn(["pending", "approved", "rejected"]),
  ],
  validate,
  updateDonorStatus
);

router.post(
  "/:id/log-donation",
  [param("id").isMongoId()],
  validate,
  logDonation
);

export default router;
