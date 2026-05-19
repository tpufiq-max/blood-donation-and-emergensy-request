import Donor from "../models/donorModel.js";
import Stock from "../models/stockModel.js";
import Request from "../models/requestModel.js";
import { asyncHandler } from "../utils/ApiError.js";

/**
 * GET /api/stats/overview
 */
export const getOverviewStats = asyncHandler(async (req, res) => {
  const [
    totalDonors,
    approvedDonors,
    totalStockEntries,
    totalUnitsAgg,
    totalRequests,
    pending,
    approved,
    rejected,
    critical,
    lowStock,
  ] = await Promise.all([
    Donor.countDocuments(),
    Donor.countDocuments({ status: "approved" }),
    Stock.countDocuments(),
    Stock.aggregate([{ $group: { _id: null, total: { $sum: "$availableUnits" } } }]),
    Request.countDocuments(),
    Request.countDocuments({ status: "Pending" }),
    Request.countDocuments({ status: "Approved" }),
    Request.countDocuments({ status: "Rejected" }),
    Request.countDocuments({ priority: "Critical", status: "Pending" }),
    Stock.aggregate([
      { $match: { $expr: { $lte: ["$availableUnits", "$lowStockThreshold"] } } },
      { $count: "count" },
    ]),
  ]);

  res.json({
    totalDonors,
    approvedDonors,
    totalStockEntries,
    totalUnits: totalUnitsAgg[0]?.total || 0,
    totalRequests,
    pending,
    approved,
    rejected,
    criticalPending: critical,
    lowStockCount: lowStock[0]?.count || 0,
  });
});

/**
 * GET /api/stats/requests-per-day  (last 14 days)
 */
export const getRequestsPerDay = asyncHandler(async (req, res) => {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - 13);
  startDate.setHours(0, 0, 0, 0);

  const data = await Request.aggregate([
    { $match: { createdAt: { $gte: startDate } } },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  // Fill missing days with zeros for a continuous chart
  const series = [];
  for (let i = 0; i < 14; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    const key = d.toISOString().slice(0, 10);
    const found = data.find((x) => x._id === key);
    series.push({ _id: key, count: found ? found.count : 0 });
  }

  res.json(series);
});

/**
 * GET /api/stats/stock-by-group
 */
export const getStockByGroup = asyncHandler(async (req, res) => {
  const stock = await Stock.find().sort({ bloodGroup: 1 });
  res.json(
    stock.map((s) => ({
      bloodGroup: s.bloodGroup,
      availableUnits: s.availableUnits,
      lowStockThreshold: s.lowStockThreshold,
      isLow: s.availableUnits <= s.lowStockThreshold,
    }))
  );
});

/**
 * GET /api/stats/request-status-breakdown
 */
export const getRequestStatusBreakdown = asyncHandler(async (req, res) => {
  const data = await Request.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);
  res.json(data.map((d) => ({ status: d._id, count: d.count })));
});
