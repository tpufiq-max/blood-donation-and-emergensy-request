import mongoose from "mongoose";

const BLOOD_GROUPS = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];
const DONATION_COOLDOWN_DAYS = 90; // standard whole-blood eligibility window

const donorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    bloodGroup: { type: String, required: true, enum: BLOOD_GROUPS, index: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: "", trim: true, lowercase: true },
    age: { type: Number, min: 16, max: 100 },
    gender: { type: String, enum: ["Male", "Female", "Other", ""], default: "" },
    address: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      index: true,
    },
    lastDonationDate: { type: Date, default: null },
    totalDonations: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// Virtual: derived eligibility
donorSchema.virtual("nextEligibleAt").get(function () {
  if (!this.lastDonationDate) return null;
  const next = new Date(this.lastDonationDate);
  next.setDate(next.getDate() + DONATION_COOLDOWN_DAYS);
  return next;
});

donorSchema.virtual("isEligible").get(function () {
  if (this.status !== "approved") return false;
  if (!this.lastDonationDate) return true;
  return new Date() >= this.get("nextEligibleAt");
});

donorSchema.set("toJSON", { virtuals: true });
donorSchema.set("toObject", { virtuals: true });

export default mongoose.model("Donor", donorSchema);
