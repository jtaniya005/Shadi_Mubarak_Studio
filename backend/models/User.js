import mongoose from "mongoose";

const loginHistorySchema = new mongoose.Schema(
  {
    loggedInAt: { type: Date, default: Date.now },
    ip: { type: String, default: "" },
    userAgent: { type: String, default: "" }
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    phone: { type: String, default: "" },
    role: { type: String, enum: ["couple", "vendor", "admin", "user"], default: "couple" },
    weddingDetails: {
      coupleName: { type: String, default: "Royal Wedding Celebration" },
      date: { type: String, default: "2027-02-14" },
      city: { type: String, default: "Jaipur" },
      budget: { type: Number, default: 1500000 },
      theme: { type: String, default: "Floral Pastel" }
    },
    lastLoginAt: { type: Date, default: Date.now },
    loginCount: { type: Number, default: 1 },
    loginHistory: { type: [loginHistorySchema], default: [] }
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
