import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";

import Donor from "../models/donorModel.js";
import Stock from "../models/stockModel.js";
import Request from "../models/requestModel.js";
import StockHistory from "../models/stockHistoryModel.js";

dotenv.config();

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

const STOCK_SEED = [
  { bloodGroup: "A+", availableUnits: 32, lowStockThreshold: 10 },
  { bloodGroup: "A-", availableUnits: 8, lowStockThreshold: 10 },
  { bloodGroup: "B+", availableUnits: 24, lowStockThreshold: 10 },
  { bloodGroup: "B-", availableUnits: 6, lowStockThreshold: 10 },
  { bloodGroup: "O+", availableUnits: 45, lowStockThreshold: 15 },
  { bloodGroup: "O-", availableUnits: 4, lowStockThreshold: 15 },
  { bloodGroup: "AB+", availableUnits: 12, lowStockThreshold: 8 },
  { bloodGroup: "AB-", availableUnits: 3, lowStockThreshold: 5 },
];

const DONOR_SEED = [
  { name: "Aarav Sharma", bloodGroup: "O+", phone: "9876543210", email: "aarav@example.com", age: 28, gender: "Male", status: "approved" },
  { name: "Priya Patel", bloodGroup: "A+", phone: "9876543211", email: "priya@example.com", age: 31, gender: "Female", status: "approved" },
  { name: "Rohan Mehta", bloodGroup: "B+", phone: "9876543212", email: "rohan@example.com", age: 25, gender: "Male", status: "approved" },
  { name: "Ishita Roy", bloodGroup: "AB+", phone: "9876543213", email: "ishita@example.com", age: 29, gender: "Female", status: "pending" },
  { name: "Karan Singh", bloodGroup: "O-", phone: "9876543214", email: "karan@example.com", age: 34, gender: "Male", status: "approved" },
  { name: "Neha Kapoor", bloodGroup: "A-", phone: "9876543215", email: "neha@example.com", age: 27, gender: "Female", status: "approved" },
  { name: "Vikram Iyer", bloodGroup: "B-", phone: "9876543216", email: "vikram@example.com", age: 40, gender: "Male", status: "rejected" },
  { name: "Sara Khan", bloodGroup: "AB-", phone: "9876543217", email: "sara@example.com", age: 22, gender: "Female", status: "pending" },
  { name: "Arjun Reddy", bloodGroup: "O+", phone: "9876543218", email: "arjun@example.com", age: 33, gender: "Male", status: "approved" },
  { name: "Maya Joshi", bloodGroup: "A+", phone: "9876543219", email: "maya@example.com", age: 26, gender: "Female", status: "approved" },
];

const REQUEST_SEED = [
  {
    name: "Patient: Rajesh K.",
    hospitalName: "Apollo Hospital",
    contactPhone: "9123456789",
    bloodGroup: "O-",
    units: 2,
    priority: "Critical",
    status: "Pending",
    notes: "Trauma case, ICU",
  },
  {
    name: "Patient: Anjali D.",
    hospitalName: "Fortis Hospital",
    contactPhone: "9123456788",
    bloodGroup: "A+",
    units: 1,
    priority: "Urgent",
    status: "Pending",
  },
  {
    name: "Patient: Mohammed S.",
    hospitalName: "Max Healthcare",
    contactPhone: "9123456787",
    bloodGroup: "B+",
    units: 3,
    priority: "Normal",
    status: "Pending",
  },
  {
    name: "Patient: Sunita V.",
    hospitalName: "AIIMS",
    contactPhone: "9123456786",
    bloodGroup: "AB+",
    units: 1,
    priority: "Urgent",
    status: "Approved",
  },
  {
    name: "Patient: Deepak T.",
    hospitalName: "Manipal Hospitals",
    contactPhone: "9123456785",
    bloodGroup: "O+",
    units: 4,
    priority: "Normal",
    status: "Approved",
  },
  {
    name: "Patient: Riya P.",
    hospitalName: "Narayana Health",
    contactPhone: "9123456784",
    bloodGroup: "A-",
    units: 2,
    priority: "Critical",
    status: "Rejected",
    notes: "Insufficient stock at request time",
  },
];

(async () => {
  try {
    await connectDB();

    // Reset domain collections (NOT users)
    await Promise.all([
      Donor.deleteMany({}),
      Stock.deleteMany({}),
      Request.deleteMany({}),
      StockHistory.deleteMany({}),
    ]);
    // eslint-disable-next-line no-console
    console.log("Cleared donors, stock, requests, stockHistory");

    await Stock.insertMany(STOCK_SEED);
    // eslint-disable-next-line no-console
    console.log(`Inserted ${STOCK_SEED.length} stock entries`);

    await Donor.insertMany(DONOR_SEED);
    // eslint-disable-next-line no-console
    console.log(`Inserted ${DONOR_SEED.length} donors`);

    // Spread requests across the last 14 days for chart variety
    const now = Date.now();
    const requestsWithDates = REQUEST_SEED.map((r, i) => ({
      ...r,
      createdAt: new Date(now - i * 24 * 60 * 60 * 1000),
    }));
    await Request.insertMany(requestsWithDates);
    // eslint-disable-next-line no-console
    console.log(`Inserted ${REQUEST_SEED.length} requests`);

    // eslint-disable-next-line no-console
    console.log("Seed complete");
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Seed data failed:", err);
    process.exit(1);
  }
})();
