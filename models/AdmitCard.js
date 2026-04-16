import mongoose from "mongoose";

const AdmitCardSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    examId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Exam",
      required: true,
    },
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
    },
    rollNumber: { type: String, required: true },
    venue: { type: String, default: "Online" },
    scheduleNote: { type: String, default: "" },
    examDate: { type: String, default: "" },
    reportingTime: { type: String, default: "" },
    instructions: { type: String, default: "" },
  },
  { timestamps: true }
);

export default mongoose.models.AdmitCard ||
  mongoose.model("AdmitCard", AdmitCardSchema);
