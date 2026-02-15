import mongoose from "mongoose";

const stockSchema = new mongoose.Schema({
  bloodGroup: {
    type: String,
    required: true,
  },
  availableUnits: {
    type: Number,
    required: true,
    default: 0
  }
}, { timestamps: true });

const Stock = mongoose.model("Stock", stockSchema);

export default Stock;
