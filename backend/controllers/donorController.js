import Donor from "../models/donorModel.js";

// GET DONORS
export const getDonors = async (req, res) => {
  try {
    const q = req.query.q || "";
    const filter = q ? { name: { $regex: q, $options: "i" } } : {};

    const donors = await Donor.find(filter).sort({ createdAt: -1 });
    res.json(donors);
  } catch (error) {
    res.status(500).json({ message: "Error fetching donors" });
  }
};

// ADD DONOR
export const addDonor = async (req, res) => {
  try {
    const donor = await Donor.create(req.body);
    res.status(201).json(donor);
  } catch (error) {
    res.status(500).json({ message: "Error creating donor" });
  }
};

// UPDATE DONOR
export const updateDonor = async (req, res) => {
  try {
    const donor = await Donor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(donor);
  } catch (error) {
    res.status(500).json({ message: "Error updating donor" });
  }
};

// DELETE DONOR
export const deleteDonor = async (req, res) => {
  try {
    await Donor.findByIdAndDelete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ message: "Error deleting donor" });
  }
};

// UPDATE STATUS
export const updateDonorStatus = async (req, res) => {
  try {
    const donor = await Donor.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    res.json(donor);
  } catch (error) {
    res.status(500).json({ message: "Error updating status" });
  }
};
