import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    password: { type: String, required: true, select: false },
    role: {
      type: String,
      enum: ["student", "branch", "admin"],
      required: true,
    },
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      default: null,
    },
    phone: { type: String, default: "" },
    avatarUrl: { type: String, default: "" },
    verifiedOnline: { type: Boolean, default: false },
  },
  { timestamps: true }
);

UserSchema.index({ branchId: 1, role: 1 });
UserSchema.index({ role: 1, createdAt: -1 });

export default mongoose.models.User || mongoose.model("User", UserSchema);
