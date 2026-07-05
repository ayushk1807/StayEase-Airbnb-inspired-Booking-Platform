import mongoose from "mongoose";

const imageSchema = new mongoose.Schema(
  { url: { type: String, required: true }, publicId: String },
  { _id: false },
);

const listingSchema = new mongoose.Schema(
  {
    host: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, required: true, maxlength: 2000 },
    city: { type: String, required: true, trim: true, index: true },
    country: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 1 },
    bedrooms: { type: Number, required: true, min: 1 },
    bathrooms: { type: Number, required: true, min: 1 },
    guests: { type: Number, required: true, min: 1 },
    amenities: [{ type: String, trim: true }],
    images: {
      type: [imageSchema],
      validate: [(value) => value.length > 0, "Add at least one property image"],
    },
    rating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

listingSchema.index({ city: "text", country: "text", title: "text" });

export default mongoose.model("Listing", listingSchema);

