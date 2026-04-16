import mongoose from "mongoose";

const QuestionSchema = new mongoose.Schema({
  prompt: { type: String, required: true },
  options: [{ type: String }],
  answerIndex: { type: Number, required: true, min: 0 },
  marks: { type: Number, default: 1 },
});

const ExamSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    /** Matches Course.subjects[].name when set (subject-wise exam). */
    subjectName: { type: String, default: "" },
    subjectOrder: { type: Number, default: 0 },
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
    questions: [QuestionSchema],
    durationMinutes: { type: Number, default: 30 },
  },
  { timestamps: true }
);

ExamSchema.index({ courseId: 1 });
ExamSchema.index({ courseId: 1, subjectName: 1 });
ExamSchema.index({ branchId: 1, updatedAt: -1 });

export default mongoose.models.Exam || mongoose.model("Exam", ExamSchema);
