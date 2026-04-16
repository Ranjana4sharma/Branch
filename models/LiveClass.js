import mongoose from "mongoose";

const LiveClassSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: "" },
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
    meetingUrl: { type: String, required: true },
    provider: {
      type: String,
      enum: ["jitsi", "zoom", "meet", "custom"],
      default: "custom",
    },
    scheduledAt: { type: Date, required: true },
    durationMinutes: { type: Number, default: 60 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

LiveClassSchema.index({ branchId: 1, scheduledAt: -1 });
LiveClassSchema.index({ courseId: 1, scheduledAt: -1 });

export default mongoose.models.LiveClass ||
  mongoose.model("LiveClass", LiveClassSchema);
