import Donor from "../models/donorModel.js";
import Stock from "../models/stockModel.js";
import Request from "../models/requestModel.js";

// For top numbers
export const getOverviewStats = async (req, res) => {
  try {
    const totalDonors = await Donor.countDocuments();
    const totalStock = await Stock.countDocuments();
    const totalRequests = await Request.countDocuments();
    const approved = await Request.countDocuments({ status: "approved" });
    const pending = await Request.countDocuments({ status: "pending" });

    res.json({
      totalDonors,
      totalStock,
      totalRequests,
      approved,
      pending
    });
  } catch (error) {
    res.status(500).json({ message: "Error loading dashboard stats" });
  }
};

// For chart data (last 14 days)
export const getRequestsPerDay = async (req, res) => {
  try {
    const today = new Date();
    const startDate = new Date();
    startDate.setDate(today.getDate() - 14);

    const data = await Request.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: "%Y-%m-%d", date: "$createdAt" }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Error loading chart data" });
  }
};
