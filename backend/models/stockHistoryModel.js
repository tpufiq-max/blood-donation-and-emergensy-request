import mongoose from "mongoose";

const stockHistorySchema = new mongoose.Schema({
  bloodGroup: { type: String, required: true },
  change: { type: Number, required: true },  // +5, -3 etc
  previous: { type: Number, required: true },
  newAmount: { type: Number, required: true },
  action: { type: String, enum: ["increment", "decrement"], required: true },
  source: { type: String, default: "manual" }, // or "request-approval"
  createdAt: { type: Date, default: Date.now }
});

const StockHistory = mongoose.model("StockHistory", stockHistorySchema);

export default StockHistory;
