import mongoose from "mongoose";

const NoticeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    body: { type: String, default: "" },
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      default: null,
    },
    global: { type: Boolean, default: false },
  },
  { timestamps: true }
);

NoticeSchema.index({ global: 1, createdAt: -1 });
NoticeSchema.index({ branchId: 1, createdAt: -1 });

export default mongoose.models.Notice || mongoose.model("Notice", NoticeSchema);
