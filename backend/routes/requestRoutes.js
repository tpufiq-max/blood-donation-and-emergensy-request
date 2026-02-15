import express from "express";
import {
  createRequest,
  getRequests,
  deleteRequest,
  updateStatus
} from "../controllers/requestController.js";

const router = express.Router();

router.get("/", getRequests);
router.post("/", createRequest);
router.delete("/:id", deleteRequest);

// ONLY THIS ROUTE IS USED BY FRONTEND
router.put("/:id/status", updateStatus);

export default router;
