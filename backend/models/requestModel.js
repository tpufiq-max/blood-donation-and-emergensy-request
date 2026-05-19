import mongoose from "mongoose";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
export const REQUEST_PRIORITIES = ["Normal", "Urgent", "Critical"];
export const REQUEST_STATUSES = ["Pending", "Approved", "Rejected", "Fulfilled", "Cancelled"];

const requestSchema = new mongoose.Schema(
  {
    // Patient / requester
    name: { type: String, required: true, trim: true },
    hospitalName: { type: String, default: "", trim: true },
    contactPhone: { type: String, default: "", trim: true },
    notes: { type: String, default: "" },

    // Demand
    bloodGroup: { type: String, required: true, enum: BLOOD_GROUPS, index: true },
    units: { type: Number, required: true, min: 1 },

    // Workflow
    priority: {
      type: String,
      enum: REQUEST_PRIORITIES,
      default: "Normal",
      index: true,
    },
    status: {
      type: String,
      enum: REQUEST_STATUSES,
      default: "Pending",
      index: true,
    },

    // Audit
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    approvedAt: { type: Date, default: null },
    fulfilledFromStockId: { type: mongoose.Schema.Types.ObjectId, ref: "Stock", default: null },
  },
  { timestamps: true }
);

// Quickly query "active" emergencies first
requestSchema.index({ priority: 1, status: 1, createdAt: -1 });

export default mongoose.model("Request", requestSchema);
