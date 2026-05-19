import mongoose from "mongoose";

const stockHistorySchema = new mongoose.Schema(
  {
    bloodGroup: { type: String, required: true, index: true },
    change: { type: Number, required: true }, // +5, -3, ...
    previous: { type: Number, required: true },
    newAmount: { type: Number, required: true },
    action: { type: String, enum: ["increment", "decrement"], required: true },
    source: { type: String, default: "manual" }, // "manual" | "request-approval" | "donation"
    refId: { type: mongoose.Schema.Types.ObjectId, default: null }, // related request/donor
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

stockHistorySchema.index({ createdAt: -1 });

export default mongoose.model("StockHistory", stockHistorySchema);
