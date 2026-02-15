import express from "express";
import {
  addStock,
  getStock,
  incrementStock,
  decrementStock,
  getStockHistory
} from "../controllers/stockController.js";

const router = express.Router();

router.get("/", getStock);
router.post("/", addStock);

router.post("/:id/increment", incrementStock);
router.post("/:id/decrement", decrementStock);

router.get("/history/all", getStockHistory);

export default router;
