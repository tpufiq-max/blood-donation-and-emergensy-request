import Donor from "../models/donorModel.js";
import { ApiError, asyncHandler } from "../utils/ApiError.js";

/**
 * GET /api/donors?q=&bloodGroup=&status=
 */
export const getDonors = asyncHandler(async (req, res) => {
  const { q = "", bloodGroup, status } = req.query;
  const filter = {};
  if (q) filter.name = { $regex: q.trim(), $options: "i" };
  if (bloodGroup && bloodGroup !== "All") filter.bloodGroup = bloodGroup;
  if (status) filter.status = status;

  const donors = await Donor.find(filter).sort({ createdAt: -1 });
  res.json(donors);
});

/**
 * POST /api/donors
 */
export const addDonor = asyncHandler(async (req, res) => {
  const donor = await Donor.create(req.body);
  res.status(201).json(donor);
});

/**
 * PUT /api/donors/:id
 */
export const updateDonor = asyncHandler(async (req, res) => {
  const donor = await Donor.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!donor) throw new ApiError(404, "Donor not found");
  res.json(donor);
});

/**
 * DELETE /api/donors/:id
 */
export const deleteDonor = asyncHandler(async (req, res) => {
  const donor = await Donor.findByIdAndDelete(req.params.id);
  if (!donor) throw new ApiError(404, "Donor not found");
  res.json({ success: true });
});

/**
 * PUT /api/donors/:id/status
 */
export const updateDonorStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!["pending", "approved", "rejected"].includes(status)) {
    throw new ApiError(400, "Invalid status");
  }
  const donor = await Donor.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true }
  );
  if (!donor) throw new ApiError(404, "Donor not found");
  res.json(donor);
});

/**
 * POST /api/donors/:id/log-donation
 * Records that the donor has donated; updates lastDonationDate + totalDonations.
 */
export const logDonation = asyncHandler(async (req, res) => {
  const donor = await Donor.findById(req.params.id);
  if (!donor) throw new ApiError(404, "Donor not found");

  donor.lastDonationDate = new Date();
  donor.totalDonations = (donor.totalDonations || 0) + 1;
  await donor.save();

  res.json(donor);
});
