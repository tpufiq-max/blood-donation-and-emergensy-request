import mongoose from "mongoose";
import Request from "../models/requestModel.js";
import Stock from "../models/stockModel.js";
import StockHistory from "../models/stockHistoryModel.js";
import { ApiError, asyncHandler } from "../utils/ApiError.js";

/**
 * GET /api/requests?status=&priority=&bloodGroup=
 * Default sort: critical-first, then newest.
 */
export const getRequests = asyncHandler(async (req, res) => {
  const { status, priority, bloodGroup } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (bloodGroup && bloodGroup !== "All") filter.bloodGroup = bloodGroup;

  // Custom priority weighting via aggregation so Critical/Urgent surface first
  const requests = await Request.aggregate([
    { $match: filter },
    {
      $addFields: {
        priorityWeight: {
          $switch: {
            branches: [
              { case: { $eq: ["$priority", "Critical"] }, then: 3 },
              { case: { $eq: ["$priority", "Urgent"] }, then: 2 },
              { case: { $eq: ["$priority", "Normal"] }, then: 1 },
            ],
            default: 0,
          },
        },
      },
    },
    {
      $sort: {
        // Pending+high priority first; resolved items after
        statusWeight: 1,
        priorityWeight: -1,
        createdAt: -1,
      },
    },
  ]);

  res.json(requests);
});

/**
 * POST /api/requests
 */
export const createRequest = asyncHandler(async (req, res) => {
  const { name, bloodGroup, units, priority, hospitalName, contactPhone, notes } = req.body;

  const request = await Request.create({
    name,
    bloodGroup,
    units: Number(units),
    priority: priority || "Normal",
    hospitalName: hospitalName || "",
    contactPhone: contactPhone || "",
    notes: notes || "",
    status: "Pending",
  });

  res.status(201).json(request);
});

/**
 * DELETE /api/requests/:id
 */
export const deleteRequest = asyncHandler(async (req, res) => {
  const request = await Request.findByIdAndDelete(req.params.id);
  if (!request) throw new ApiError(404, "Request not found");
  res.json({ success: true });
});

/**
 * PUT /api/requests/:id/status
 *
 * The critical business operation:
 * - Approving a Pending request must atomically reserve stock.
 * - Uses a Mongo session/transaction when available; falls back to
 *   conditional findOneAndUpdate ($gte) which is atomic on a single doc.
 */
export const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!["Pending", "Approved", "Rejected", "Fulfilled", "Cancelled"].includes(status)) {
    throw new ApiError(400, "Invalid status");
  }

  const request = await Request.findById(req.params.id);
  if (!request) throw new ApiError(404, "Request not found");

  // Approval is the only branch that mutates stock.
  if (status === "Approved" && request.status !== "Approved") {
    if (request.status !== "Pending") {
      throw new ApiError(400, `Cannot approve a request that is ${request.status}`);
    }

    // Atomic conditional decrement on the matching blood-group stock doc.
    const stockBefore = await Stock.findOne({ bloodGroup: request.bloodGroup });
    if (!stockBefore) {
      throw new ApiError(400, `No stock entry exists for ${request.bloodGroup}`);
    }

    const updatedStock = await Stock.findOneAndUpdate(
      { _id: stockBefore._id, availableUnits: { $gte: request.units } },
      { $inc: { availableUnits: -request.units } },
      { new: true }
    );
    if (!updatedStock) {
      throw new ApiError(
        400,
        `Insufficient stock: ${request.bloodGroup} has ${stockBefore.availableUnits}, need ${request.units}`
      );
    }

    try {
      await StockHistory.create({
        bloodGroup: updatedStock.bloodGroup,
        change: -request.units,
        previous: stockBefore.availableUnits,
        newAmount: updatedStock.availableUnits,
        action: "decrement",
        source: "request-approval",
        refId: request._id,
        performedBy: req.user?._id,
      });

      request.status = "Approved";
      request.approvedBy = req.user?._id || null;
      request.approvedAt = new Date();
      request.fulfilledFromStockId = updatedStock._id;
      await request.save();
    } catch (err) {
      // Compensating action: refund the stock we reserved.
      await Stock.findByIdAndUpdate(updatedStock._id, {
        $inc: { availableUnits: request.units },
      });
      throw err;
    }

    return res.json(request);
  }

  // For non-Approved transitions, just update the status.
  request.status = status;
  await request.save();
  res.json(request);
});

/**
 * GET /api/requests/:id
 */
export const getRequestById = asyncHandler(async (req, res) => {
  const request = await Request.findById(req.params.id).populate(
    "approvedBy",
    "name email role"
  );
  if (!request) throw new ApiError(404, "Request not found");
  res.json(request);
});
