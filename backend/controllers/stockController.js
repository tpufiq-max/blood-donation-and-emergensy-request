import Stock from "../models/stockModel.js";
import StockHistory from "../models/stockHistoryModel.js";
import { ApiError, asyncHandler } from "../utils/ApiError.js";

/**
 * GET /api/stock
 */
export const getStock = asyncHandler(async (req, res) => {
  const stock = await Stock.find().sort({ bloodGroup: 1 });
  res.json(stock);
});

/**
 * POST /api/stock — create entry for a blood group
 */
export const addStock = asyncHandler(async (req, res) => {
  const { bloodGroup, availableUnits = 0, lowStockThreshold = 10 } = req.body;

  const exists = await Stock.findOne({ bloodGroup });
  if (exists) throw new ApiError(409, "Stock entry already exists for this blood group");

  const stock = await Stock.create({ bloodGroup, availableUnits, lowStockThreshold });
  res.status(201).json(stock);
});

/**
 * POST /api/stock/:id/increment  { units }
 */
export const incrementStock = asyncHandler(async (req, res) => {
  const units = Number(req.body.units);
  if (!Number.isFinite(units) || units <= 0) {
    throw new ApiError(400, "units must be a positive number");
  }

  const stock = await Stock.findById(req.params.id);
  if (!stock) throw new ApiError(404, "Stock not found");

  const previous = stock.availableUnits;
  stock.availableUnits += units;
  await stock.save();

  await StockHistory.create({
    bloodGroup: stock.bloodGroup,
    change: units,
    previous,
    newAmount: stock.availableUnits,
    action: "increment",
    source: "manual",
    performedBy: req.user?._id,
  });

  res.json(stock);
});

/**
 * POST /api/stock/:id/decrement  { units }
 */
export const decrementStock = asyncHandler(async (req, res) => {
  const units = Number(req.body.units);
  if (!Number.isFinite(units) || units <= 0) {
    throw new ApiError(400, "units must be a positive number");
  }

  // Atomic conditional update: only succeeds if enough stock exists
  const stockBefore = await Stock.findById(req.params.id);
  if (!stockBefore) throw new ApiError(404, "Stock not found");

  const updated = await Stock.findOneAndUpdate(
    { _id: req.params.id, availableUnits: { $gte: units } },
    { $inc: { availableUnits: -units } },
    { new: true }
  );
  if (!updated) throw new ApiError(400, "Not enough stock available");

  await StockHistory.create({
    bloodGroup: updated.bloodGroup,
    change: -units,
    previous: stockBefore.availableUnits,
    newAmount: updated.availableUnits,
    action: "decrement",
    source: "manual",
    performedBy: req.user?._id,
  });

  res.json(updated);
});

/**
 * PATCH /api/stock/:id  — update threshold etc.
 */
export const updateStock = asyncHandler(async (req, res) => {
  const allowed = {};
  if (req.body.lowStockThreshold !== undefined) {
    allowed.lowStockThreshold = Number(req.body.lowStockThreshold);
  }
  const stock = await Stock.findByIdAndUpdate(req.params.id, allowed, {
    new: true,
    runValidators: true,
  });
  if (!stock) throw new ApiError(404, "Stock not found");
  res.json(stock);
});

/**
 * GET /api/stock/history/all?bloodGroup=&limit=
 */
export const getStockHistory = asyncHandler(async (req, res) => {
  const { bloodGroup } = req.query;
  const limit = Math.min(parseInt(req.query.limit || "100", 10), 500);

  const filter = {};
  if (bloodGroup && bloodGroup !== "All") filter.bloodGroup = bloodGroup;

  const history = await StockHistory.find(filter)
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate("performedBy", "name email role");

  res.json(history);
});
