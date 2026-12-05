import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB, isMongoConnected } from "./config/db.js";
import { Vendor } from "./models/Vendor.js";
import { PageContent } from "./models/PageContent.js";
import { WeddingPlan } from "./models/WeddingPlan.js";
import {
  DEFAULT_VENDORS,
  DEFAULT_PAGE_CONTENT,
  createStarterPlan
} from "./data/defaultContent.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });
dotenv.config(); // fallback to root .env

const resetPlans = process.argv.includes("--reset-plans");

async function seed() {
  try {
    await connectDB();
    if (!isMongoConnected()) {
      console.error("❌ Cannot seed MongoDB because Atlas connection is unavailable. Check MONGO_URI / IP whitelist.");
      process.exit(1);
    }

    console.log("🌱 Upserting default vendors...");
    for (const vendor of DEFAULT_VENDORS) {
      await Vendor.findOneAndUpdate(
        { vendorId: vendor.vendorId },
        { $set: vendor },
        { upsert: true, new: true }
      );
    }

    console.log("🌱 Ensuring default CMS page content...");
    await PageContent.findOneAndUpdate(
      { key: "main" },
      { $setOnInsert: DEFAULT_PAGE_CONTENT },
      { upsert: true, new: true }
    );

    if (resetPlans) {
      console.log("⚠️ --reset-plans passed: resetting guest starter plan only...");
      await WeddingPlan.deleteMany({ userId: null });
      await WeddingPlan.create(createStarterPlan(null));
    } else {
      const existingGuestPlan = await WeddingPlan.findOne({ userId: null });
      if (!existingGuestPlan) {
        console.log("🌱 Creating default guest wedding plan (existing user plans preserved)...");
        await WeddingPlan.create(createStarterPlan(null));
      }
    }

    console.log("🎉 Seeding completed safely without deleting user wedding plans!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

seed();
