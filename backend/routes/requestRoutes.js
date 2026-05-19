import express from "express";
import { body, param } from "express-validator";

import {
  createRequest,
  getRequests,
  deleteRequest,
  updateStatus,
  getRequestById,
} from "../controllers/requestController.js";
import { protect, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

router.use(protect);

router.get("/", getRequests);

router.post(
  "/",
  [
    body("name").isString().trim().notEmpty(),
    body("bloodGroup").isIn(BLOOD_GROUPS),
    body("units").isInt({ min: 1 }),
    body("priority").optional().isIn(["Normal", "Urgent", "Critical"]),
    body("hospitalName").optional().isString().trim(),
    body("contactPhone").optional().isString().trim(),
  ],
  validate,
  createRequest
);

router.get("/:id", [param("id").isMongoId()], validate, getRequestById);

router.delete(
  "/:id",
  requireRole("admin"),
  [param("id").isMongoId()],
  validate,
  deleteRequest
);

router.put(
  "/:id/status",
  [
    param("id").isMongoId(),
    body("status").isIn(["Pending", "Approved", "Rejected", "Fulfilled", "Cancelled"]),
  ],
  validate,
  updateStatus
);

export default router;
