import mongoose from "mongoose";

const IdCardSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
    },
    cardNumber: { type: String, required: true },
    validUntil: { type: Date, default: null },
    photoUrl: { type: String, default: "" },
    programLabel: { type: String, default: "" },
    bloodGroup: { type: String, default: "" },
    dateOfBirth: { type: String, default: "" },
    address: { type: String, default: "" },
    emergencyContact: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.IdCard || mongoose.model("IdCard", IdCardSchema);
