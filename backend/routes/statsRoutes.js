import express from "express";
import {
  getOverviewStats,
  getRequestsPerDay,
  getStockByGroup,
  getRequestStatusBreakdown,
} from "../controllers/statsController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);

router.get("/overview", getOverviewStats);
router.get("/requests-per-day", getRequestsPerDay);
router.get("/stock-by-group", getStockByGroup);
router.get("/request-status-breakdown", getRequestStatusBreakdown);

export default router;
