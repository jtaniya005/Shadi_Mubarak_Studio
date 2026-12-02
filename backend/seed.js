import mongoose from "mongoose";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import { Vendor } from "./models/Vendor.js";
import { WeddingPlan } from "./models/WeddingPlan.js";

import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });
dotenv.config(); // fallback to root .env

const SEED_VENDORS = [
  {
    vendorId: 1,
    name: "Rang Mahal Palace",
    cat: "Venue",
    city: "Jaipur",
    rating: 4.8,
    base: 450000,
    themes: ["Royal Heritage"],
    pk: [
      ["Day Wedding", 450000, "400 guests, lawn, royal bridal suite, haveli lighting"],
      ["Full Weekend", 800000, "3 days, 2 grand stages, 24 heritage guest rooms"]
    ],
    verified: true,
    tagline: "17th-century palatial courtyards with majestic Aravalli backdrop",
    exp: "15+ yrs",
    verifiedPoints: ["Govt Licensed & Audited", "Dedicated Generator & Rain-backup", "Zero Hidden Service Fees"],
    image: "/images/vendors/rang-mahal.jpg"
  },
  {
    vendorId: 2,
    name: "Lotus Greens",
    cat: "Venue",
    city: "Udaipur",
    rating: 4.5,
    base: 300000,
    themes: ["Boho Garden", "Floral Pastel"],
    pk: [
      ["Garden Evening", 300000, "250 guests, canopy fairy lights, fountain lawn"],
      ["Lakeside Deluxe", 520000, "Lake Pichola deck, 350 guests, sunset mandap"]
    ],
    verified: true,
    tagline: "Lake-view emerald lawns ideal for sunset pheras & twilight cocktails",
    exp: "9+ yrs",
    verifiedPoints: ["Eco-Certified Green Venue", "Sound curfew extension till 1 AM", "Valet & 120 Car Parking"],
    image: "/images/vendors/lotus-greens.jpg"
  },
  {
    vendorId: 3,
    name: "Saffron Table",
    cat: "Catering",
    city: "Jaipur",
    rating: 4.7,
    base: 1200,
    themes: ["Royal Heritage"],
    pk: [
      ["Classic (per plate)", 1200, "18 dishes, 3 royal live counters, silver service"],
      ["Grand (per plate)", 1800, "30 dishes, 6 live counters, midnight halwai bazaar"]
    ],
    verified: true,
    tagline: "Authentic Mewari & Awadhi royal banquets crafted by master khansamas",
    exp: "18+ yrs",
    verifiedPoints: ["FSSAI 5-Star Kitchen Audit", "Tasting Session Included", "Hygienic Bio-Cutlery"],
    image: "/images/vendors/saffron-table.jpg"
  },
  {
    vendorId: 4,
    name: "Green Leaf Kitchen",
    cat: "Catering",
    city: "Delhi",
    rating: 4.3,
    base: 900,
    themes: ["Minimal Modern", "Boho Garden"],
    pk: [
      ["Plant-forward (per plate)", 900, "Curated farm-to-table tasting menu & cold-pressed bar"],
      ["Fusion (per plate)", 1300, "Pan-Asian & Mediterranean live counters with botanical mocktails"]
    ],
    verified: false,
    tagline: "Modern clean culinary experience with zero food wastage commitment",
    exp: "6+ yrs",
    verifiedPoints: ["FSSAI Registered", "Nutritional customisation", "Live Chef station"],
    image: "/images/vendors/green-leaf.jpg"
  },
  {
    vendorId: 5,
    name: "Petal & Thread",
    cat: "Decor",
    city: "Udaipur",
    rating: 4.9,
    base: 220000,
    themes: ["Floral Pastel", "Boho Garden"],
    pk: [
      ["Mandap Only", 120000, "Lotus floral mandap, royal entry walkway, 20 centrepieces"],
      ["Full Venue", 220000, "Mandap, bespoke sangeet stage, lounge tents & ambient warm wash"]
    ],
    verified: true,
    tagline: "Celebrity floral designers creating ethereal pastel mandaps & fairy-lit tunnels",
    exp: "11+ yrs",
    verifiedPoints: ["Fresh Holland/Bangalore Florals", "3D Sketch Approval Prior to Event", "On-site Crew of 25"],
    image: "/images/vendors/petal-thread.jpg"
  },
  {
    vendorId: 6,
    name: "Stone & Linen",
    cat: "Decor",
    city: "Delhi",
    rating: 4.4,
    base: 160000,
    themes: ["Minimal Modern"],
    pk: [
      ["Essential", 90000, "Geometric mandap, warm candlelight aisle, minimalist signage"],
      ["Signature", 160000, "Full bespoke venue styling, ivory silks, organic botanicals"]
    ],
    verified: true,
    tagline: "Contemporary architectural wedding decor with warm organic textures",
    exp: "7+ yrs",
    verifiedPoints: ["Custom 3D CAD Renders", "Sustainable Bamboo & Linen", "Transparent Pricing Sheet"],
    image: "/images/vendors/stone-linen.jpg"
  },
  {
    vendorId: 7,
    name: "Frame Stories",
    cat: "Photography",
    city: "Jaipur",
    rating: 4.8,
    base: 150000,
    themes: ["Royal Heritage", "Floral Pastel"],
    pk: [
      ["Photo + Video", 150000, "2 candid photographers, 1 royal cinematographer, 4K edit"],
      ["Premium Film", 260000, "Drone aerials, same-day 3-min teaser, 3 handcrafted Italian albums"]
    ],
    verified: true,
    tagline: "Vogue-featured visual storytellers capturing raw emotions & timeless grandeur",
    exp: "10+ yrs",
    verifiedPoints: ["Sony FX Cinema Rigs", "Guaranteed 21-Day Final Delivery", "Dual Memory Card Backup"],
    image: "/images/vendors/frame-stories.jpg"
  },
  {
    vendorId: 8,
    name: "Candid Karma",
    cat: "Photography",
    city: "Delhi",
    rating: 4.2,
    base: 80000,
    themes: ["Minimal Modern", "Boho Garden"],
    pk: [
      ["Candid Day", 80000, "1 candid photographer, 300 color-graded edits, high-res drive"],
      ["Candid Plus", 120000, "2 photographers, drone coverage, pre-wedding couple shoot"]
    ],
    verified: false,
    tagline: "Intimate, candid documentary photography focusing on genuine family smiles",
    exp: "5+ yrs",
    verifiedPoints: ["High-Speed Cloud Gallery", "Flexible ceremony hours", "Complimentary reels package"],
    image: "/images/vendors/candid-karma.jpg"
  }
];

const SEED_PLAN = {
  couple: "Royal Wedding Celebration",
  date: "2027-02-14",
  budget: 1500000,
  theme: "Floral Pastel",
  tradition: "North Indian / Punjabi",
  city: "Jaipur",
  saved: [5, 1],
  views: { Decor: 3, Venue: 2 },
  quotes: [],
  conciergeRequested: false,
  events: [
    {
      id: 1,
      name: "Mehendi & Sangeet",
      date: "2027-02-12",
      tasks: [
        { id: 1, t: "Book mehendi artists", who: "Bride", done: true },
        { id: 2, t: "Finalise chaat & dessert menu", who: "Family", done: false },
        { id: 5, t: "DJ & Dhol playlist rehearsal", who: "Groom", done: false }
      ]
    },
    {
      id: 2,
      name: "Wedding Ceremony (Saat Phere)",
      date: "2027-02-14",
      tasks: [
        { id: 3, t: "Confirm Vedic Pandit ji for Amrit Siddhi Muhurat", who: "Groom's Side", done: true },
        { id: 4, t: "Mandap 3D sketch approval with Petal & Thread", who: "Bride's Side", done: false },
        { id: 6, t: "Arrange Jaimala garlands & rose petal baskets", who: "Sister", done: false }
      ]
    }
  ],
  guests: [
    { id: 1, name: "Nani Ji", side: "Bride", rsvp: "Yes", table: 1 },
    { id: 2, name: "Rohan Mehta", side: "Groom", rsvp: "Yes", table: 2 },
    { id: 3, name: "Simran Kaur", side: "Bride", rsvp: "Pending", table: 1 },
    { id: 4, name: "Dev Arora", side: "Groom", rsvp: "No", table: 2 },
    { id: 5, name: "Isha Rao", side: "Bride", rsvp: "Pending", table: 3 },
    { id: 6, name: "Chacha Ji & Family", side: "Groom", rsvp: "Yes", table: 1 },
    { id: 7, name: "Vikram Malhotra", side: "Bride", rsvp: "Yes", table: 4 }
  ],
  expenses: [
    { id: 1, item: "Venue advance (Rang Mahal)", cat: "Venue", amt: 150000, paid: true },
    { id: 2, item: "Floral mandap booking (Petal & Thread)", cat: "Decor", amt: 60000, paid: true },
    { id: 3, item: "Bridal lehenga & sherwani", cat: "Attire", amt: 140000, paid: true },
    { id: 4, item: "Catering tasting token", cat: "Catering", amt: 20000, paid: false }
  ]
};

async function seed() {
  try {
    await connectDB();
    console.log("🌱 Clearing old data...");
    await Vendor.deleteMany({});
    await WeddingPlan.deleteMany({});

    console.log("🌱 Seeding vendors...");
    await Vendor.insertMany(SEED_VENDORS);

    console.log("🌱 Seeding wedding plan...");
    await WeddingPlan.create(SEED_PLAN);

    console.log("🎉 Seeding completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

seed();
