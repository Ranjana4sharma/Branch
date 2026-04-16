import mongoose from "mongoose";

const GalleryItemSchema = new mongoose.Schema(
  {
    title: { type: String, default: "" },
    type: { type: String, enum: ["photo", "video"], required: true },
    url: { type: String, required: true },
    branchId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Branch",
      default: null,
    },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

GalleryItemSchema.index({ featured: -1, createdAt: -1 });
GalleryItemSchema.index({ branchId: 1, featured: -1, createdAt: -1 });

export default mongoose.models.GalleryItem ||
  mongoose.model("GalleryItem", GalleryItemSchema);
