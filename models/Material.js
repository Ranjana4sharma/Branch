import mongoose from "mongoose";

const MaterialSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    type: { type: String, enum: ["video", "pdf", "doc"], required: true },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
    },
    subjectName: { type: String, default: "" },
    url: { type: String, required: true },
  },
  { timestamps: true }
);

MaterialSchema.index({ courseId: 1, createdAt: -1 });
MaterialSchema.index({ branchId: 1 });

export default mongoose.models.Material ||
  mongoose.model("Material", MaterialSchema);
