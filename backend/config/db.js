import mongoose from "mongoose";

let mongoConnected = false;

export const isMongoConnected = () => mongoConnected && mongoose.connection.readyState === 1;

export const connectDB = async () => {
  if (!process.env.MONGO_URI) {
    console.warn("⚠️ MONGO_URI not set — using persistent local JSON database (backend/data/local-db.json).");
    mongoConnected = false;
    return false;
  }

  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      serverSelectionTimeoutMS: 4000,
      connectTimeoutMS: 4000,
      socketTimeoutMS: 10000
    });
    mongoConnected = true;
    console.log(`✅ MongoDB Atlas Connected: ${conn.connection.host} / ${conn.connection.name}`);
    return true;
  } catch (error) {
    mongoConnected = false;
    console.warn(`⚠️ MongoDB Atlas unavailable (${error.message}).`);
    console.warn("👉 Tip: Whitelist your IP (or 0.0.0.0/0) in MongoDB Atlas → Network Access.");
    console.warn("💾 Running with persistent local JSON database (backend/data/local-db.json) until Atlas is reachable.");
    return false;
  }
};
