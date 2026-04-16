import mongoose from "mongoose";

const CertificateSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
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
    certificateId: { type: String, required: true, unique: true },
    studentName: { type: String, required: true },
    courseTitle: { type: String, required: true },
    issuedAt: { type: Date, default: Date.now },
    examPassed: { type: Boolean, default: false },
    /** Path to uploaded file e.g. /uploads/certificates/uuid.pdf */
    documentUrl: { type: String, default: "" },
  },
  { timestamps: true }
);

CertificateSchema.index({ userId: 1, courseId: 1 });

export default mongoose.models.Certificate ||
  mongoose.model("Certificate", CertificateSchema);
