import express from "express";
import {
  getDonors,
  addDonor,
  updateDonor,
  deleteDonor,
  updateDonorStatus
} from "../controllers/donorController.js";

const router = express.Router();

router.get("/", getDonors);
router.post("/", addDonor);
router.put("/:id", updateDonor);
router.delete("/:id", deleteDonor);
router.put("/:id/status", updateDonorStatus);

export default router;
