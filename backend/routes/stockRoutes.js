import express from "express";
import { body, param } from "express-validator";

import {
  addStock,
  getStock,
  incrementStock,
  decrementStock,
  updateStock,
  getStockHistory,
} from "../controllers/stockController.js";
import { protect, requireRole } from "../middleware/auth.js";
import { validate } from "../middleware/validate.js";

const router = express.Router();

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

router.use(protect);

router.get("/", getStock);
router.get("/history/all", getStockHistory);

router.post(
  "/",
  requireRole("admin"),
  [
    body("bloodGroup").isIn(BLOOD_GROUPS),
    body("availableUnits").optional().isInt({ min: 0 }),
    body("lowStockThreshold").optional().isInt({ min: 0 }),
  ],
  validate,
  addStock
);

router.post(
  "/:id/increment",
  [param("id").isMongoId(), body("units").isInt({ min: 1 })],
  validate,
  incrementStock
);

router.post(
  "/:id/decrement",
  [param("id").isMongoId(), body("units").isInt({ min: 1 })],
  validate,
  decrementStock
);

router.patch(
  "/:id",
  requireRole("admin"),
  [param("id").isMongoId(), body("lowStockThreshold").optional().isInt({ min: 0 })],
  validate,
  updateStock
);

export default router;
