import mongoose from "mongoose";

const SubjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  order: { type: Number, default: 0 },
});

const CourseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
    },
    subjects: [SubjectSchema],
    thumbnailUrl: { type: String, default: "" },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

CourseSchema.index({ branchId: 1, active: 1, updatedAt: -1 });
CourseSchema.index({ branchId: 1 });

export default mongoose.models.Course || mongoose.model("Course", CourseSchema);
