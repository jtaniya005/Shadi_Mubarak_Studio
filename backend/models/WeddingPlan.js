import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  id: Number,
  t: { type: String, required: true },
  who: { type: String, default: "Couple" },
  done: { type: Boolean, default: false }
});

const eventSchema = new mongoose.Schema({
  id: Number,
  name: { type: String, required: true },
  date: { type: String },
  tasks: [taskSchema]
});

const guestSchema = new mongoose.Schema({
  id: Number,
  name: { type: String, required: true },
  side: { type: String, enum: ["Bride", "Groom"], default: "Bride" },
  rsvp: { type: String, enum: ["Yes", "Pending", "No"], default: "Pending" },
  table: { type: Number, default: 1 }
});

const expenseSchema = new mongoose.Schema({
  id: Number,
  item: { type: String, required: true },
  cat: { type: String, default: "Misc" },
  amt: { type: Number, default: 0 },
  paid: { type: Boolean, default: false }
});

const weddingPlanSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", index: true, default: null },
    couple: { type: String, default: "Royal Wedding Celebration" },
    date: { type: String, default: "2027-02-14" },
    budget: { type: Number, default: 1500000 },
    theme: { type: String, default: "Floral Pastel" },
    tradition: { type: String, default: "North Indian / Punjabi" },
    city: { type: String, default: "Jaipur" },
    saved: [{ type: mongoose.Schema.Types.Mixed }],
    views: { type: Map, of: Number, default: {} },
    quotes: [{ type: mongoose.Schema.Types.Mixed }],
    conciergeRequested: { type: Boolean, default: false },
    conciergeDetails: { type: mongoose.Schema.Types.Mixed, default: null },
    events: [eventSchema],
    guests: [guestSchema],
    expenses: [expenseSchema]
  },
  { timestamps: true }
);

export const WeddingPlan = mongoose.model("WeddingPlan", weddingPlanSchema);
