import express from "express";
import { getOverviewStats, getRequestsPerDay } from "../controllers/statsController.js";

const router = express.Router();

router.get("/overview", getOverviewStats);
router.get("/requests-per-day", getRequestsPerDay);

export default router;
