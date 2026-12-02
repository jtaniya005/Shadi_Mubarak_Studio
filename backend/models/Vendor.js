import mongoose from "mongoose";

const vendorSchema = new mongoose.Schema(
  {
    vendorId: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    cat: { type: String, required: true }, // Venue, Catering, Decor, Photography
    city: { type: String, required: true },
    rating: { type: Number, default: 4.5 },
    base: { type: Number, required: true },
    themes: [{ type: String }],
    pk: [{ type: mongoose.Schema.Types.Mixed }], // packages [ [name, price, desc] ]
    verified: { type: Boolean, default: true },
    tagline: { type: String, default: "" },
    exp: { type: String, default: "5+ yrs" },
    verifiedPoints: [{ type: String }],
    image: { type: String, default: "" }
  },
  { timestamps: true }
);

export const Vendor = mongoose.model("Vendor", vendorSchema);
