import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { connectDB, isMongoConnected } from "./config/db.js";
import * as store from "./utils/store.js";
import {
  hashPassword,
  verifyPassword,
  safeEqual,
  signToken,
  requireUser,
  optionalUser,
  requireAdmin
} from "./utils/auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });
dotenv.config(); // fallback to root .env

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "2mb" }));

const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const sanitizeUser = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  phone: u.phone || "",
  role: u.role,
  weddingDetails: u.weddingDetails,
  lastLoginAt: u.lastLoginAt,
  loginCount: u.loginCount || 0,
  createdAt: u.createdAt
});

const serializePlan = (plan) => {
  if (!plan) return null;
  const obj = plan.toObject ? plan.toObject() : { ...plan };
  if (obj.views instanceof Map) {
    obj.views = Object.fromEntries(obj.views);
  }
  return {
    couple: obj.couple,
    date: obj.date,
    budget: obj.budget,
    theme: obj.theme,
    tradition: obj.tradition,
    city: obj.city,
    saved: obj.saved || [],
    views: obj.views || {},
    quotes: obj.quotes || [],
    conciergeRequested: !!obj.conciergeRequested,
    conciergeDetails: obj.conciergeDetails || null,
    events: obj.events || [],
    guests: obj.guests || [],
    expenses: obj.expenses || []
  };
};

// ============================================================
// PUBLIC HEALTH & CONTENT ROUTES
// ============================================================

app.get("/api/health", (_req, res) => {
  res.json({
    status: "online",
    dbMode: isMongoConnected() ? "mongodb-atlas" : "local-json",
    message: "SubhVivah Wedding Studio MERN Backend is running!",
    timestamp: new Date().toISOString()
  });
});

app.get("/api/vendors", async (req, res) => {
  try {
    const vendors = await store.listVendors(req.query);
    res.json(vendors);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/content", async (_req, res) => {
  try {
    const content = await store.getPageContent();
    res.json(content);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ============================================================
// USER AUTH & PER-USER DATABASE PERSISTENCE ROUTES
// ============================================================

app.post("/api/auth/register", async (req, res) => {
  try {
    const { name, email, password, phone, role, weddingDetails } = req.body;
    const cleanEmail = (email || "").trim().toLowerCase();

    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      return res.status(400).json({ error: "Please provide a valid email address (e.g. name@domain.com)." });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    const existing = await store.findUserByEmail(cleanEmail);
    if (existing) {
      return res.status(400).json({ error: "An account already exists with this email. Please Sign In." });
    }

    // Never allow public signup as admin
    const safeRole = role === "vendor" ? "vendor" : "couple";
    const details = {
      coupleName: weddingDetails?.coupleName || name || "Royal Wedding Celebration",
      date: weddingDetails?.date || "2027-02-14",
      city: weddingDetails?.city || "Jaipur",
      budget: Number(weddingDetails?.budget) || 1500000,
      theme: weddingDetails?.theme || "Floral Pastel"
    };

    const now = new Date();
    const ip = req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "";
    const userAgent = req.headers["user-agent"] || "";

    const user = await store.createUser({
      name: (name || details.coupleName || "Royal Couple").trim(),
      email: cleanEmail,
      password: hashPassword(password),
      phone: (phone || "").trim(),
      role: safeRole,
      weddingDetails: details,
      lastLoginAt: now,
      loginCount: 1,
      loginHistory: [{ loggedInAt: now, ip: String(ip), userAgent: String(userAgent).slice(0, 200) }]
    });

    const plan = await store.getOrCreatePlanForUser(user._id, details);
    const token = signToken({ userId: String(user._id), email: user.email, role: user.role });

    res.status(201).json({
      message: "Registration successful",
      token,
      user: sanitizeUser(user),
      plan: serializePlan(plan)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password, name, role, weddingDetails } = req.body;
    const cleanEmail = (email || "").trim().toLowerCase();

    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      return res.status(400).json({ error: "Please provide a valid email address." });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters." });
    }

    const now = new Date();
    const ip = req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "";
    const userAgent = req.headers["user-agent"] || "";

    let user = await store.findUserByEmail(cleanEmail);

    // If this email is signing in for the first time, auto-create their workspace in DB
    if (!user) {
      const safeRole = role === "vendor" ? "vendor" : "couple";
      const emailPrefix = cleanEmail.split("@")[0].replace(/[._-]+/g, " ").trim();
      const friendlyName =
        (name && name.trim()) ||
        (emailPrefix
          ? emailPrefix.replace(/\b\w/g, (c) => c.toUpperCase())
          : "Royal Couple");

      const details = {
        coupleName: weddingDetails?.coupleName || friendlyName || "Royal Wedding Celebration",
        date: weddingDetails?.date || "2027-02-14",
        city: weddingDetails?.city || "Jaipur",
        budget: Number(weddingDetails?.budget) || 1500000,
        theme: weddingDetails?.theme || "Floral Pastel"
      };

      user = await store.createUser({
        name: friendlyName,
        email: cleanEmail,
        password: hashPassword(password),
        phone: "",
        role: safeRole,
        weddingDetails: details,
        lastLoginAt: now,
        loginCount: 1,
        loginHistory: [{ loggedInAt: now, ip: String(ip), userAgent: String(userAgent).slice(0, 200) }]
      });

      const plan = await store.getOrCreatePlanForUser(user._id, details);
      const token = signToken({ userId: String(user._id), email: user.email, role: user.role });

      return res.json({
        message: "Login successful",
        token,
        user: sanitizeUser(user),
        plan: serializePlan(plan)
      });
    }

    if (!verifyPassword(password, user.password)) {
      return res.status(401).json({ error: "Incorrect password for this account. Please check your password." });
    }

    const patch = {
      lastLoginAt: now,
      loginCount: (user.loginCount || 0) + 1,
      loginHistory: [
        { loggedInAt: now, ip: String(ip), userAgent: String(userAgent).slice(0, 200) },
        ...(user.loginHistory || [])
      ].slice(0, 20)
    };
    if (!user.password.startsWith("scrypt$")) {
      patch.password = hashPassword(password);
    }

    const updatedUser = await store.updateUserById(user._id, patch);
    const plan = await store.getOrCreatePlanForUser(user._id, updatedUser.weddingDetails);
    const token = signToken({ userId: String(user._id), email: user.email, role: user.role });

    res.json({
      message: "Login successful",
      token,
      user: sanitizeUser(updatedUser),
      plan: serializePlan(plan)
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/auth/me", requireUser, async (req, res) => {
  try {
    const user = await store.findUserById(req.user.userId);
    if (!user) return res.status(404).json({ error: "User not found" });
    const plan = await store.getOrCreatePlanForUser(user._id, user.weddingDetails);
    res.json({ user: sanitizeUser(user), plan: serializePlan(plan) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// --- WEDDING PLAN ROUTES ---
app.get("/api/plan", optionalUser, async (req, res) => {
  try {
    const userId = req.user?.userId || null;
    const user = userId ? await store.findUserById(userId) : null;
    const plan = await store.getOrCreatePlanForUser(userId, user?.weddingDetails);
    res.json(serializePlan(plan));
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put("/api/plan", requireUser, async (req, res) => {
  try {
    const allowedFields = [
      "couple",
      "date",
      "budget",
      "theme",
      "tradition",
      "city",
      "saved",
      "views",
      "quotes",
      "conciergeRequested",
      "conciergeDetails",
      "events",
      "guests",
      "expenses"
    ];
    const update = {};
    for (const key of allowedFields) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }

    const plan = await store.updatePlanForUser(req.user.userId, update);
    res.json(serializePlan(plan));
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ============================================================
// HIDDEN ADMIN PANEL ROUTES (Single Fixed ID & Password)
// ============================================================

app.post("/api/admin/login", (req, res) => {
  const { email, password } = req.body || {};
  const expectedEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const expectedPassword = process.env.ADMIN_PASSWORD || "";

  if (!expectedEmail || !expectedPassword) {
    return res.status(500).json({ error: "Admin credentials are not configured on the server." });
  }

  const cleanEmail = (email || "").trim().toLowerCase();
  if (!safeEqual(cleanEmail, expectedEmail) || !safeEqual(password || "", expectedPassword)) {
    return res.status(401).json({ error: "Invalid admin credentials." });
  }

  const token = signToken({ role: "admin", email: expectedEmail }, 60 * 60 * 12);
  res.json({
    message: "Admin authenticated",
    token,
    admin: { email: expectedEmail }
  });
});

app.get("/api/admin/verify", requireAdmin, (req, res) => {
  res.json({ valid: true, admin: { email: req.admin.email } });
});

app.get("/api/admin/overview", requireAdmin, async (_req, res) => {
  try {
    const [users, vendors, content, plans] = await Promise.all([
      store.listAllUsers(),
      store.listVendors(),
      store.getPageContent(),
      store.listAllPlans()
    ]);

    const totalLogins = users.reduce((sum, u) => sum + (u.loginCount || 0), 0);
    const vipRequests = plans.filter((p) => p.conciergeRequested).length;

    res.json({
      dbMode: isMongoConnected() ? "mongodb-atlas" : "local-json",
      stats: {
        totalUsers: users.length,
        totalLogins,
        totalVendors: vendors.length,
        verifiedVendors: vendors.filter((v) => v.verified).length,
        totalStories: (content.stories || []).length,
        totalMuhurats: (content.muhurats || []).length,
        totalPackages: (content.popularPackages || []).length,
        vipRequests
      },
      recentUsers: users.slice(0, 8).map((u) => ({
        id: u._id,
        name: u.name,
        email: u.email,
        role: u.role,
        city: u.weddingDetails?.city || "-",
        budget: u.weddingDetails?.budget || 0,
        loginCount: u.loginCount || 0,
        lastLoginAt: u.lastLoginAt || u.updatedAt || u.createdAt,
        createdAt: u.createdAt
      }))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get("/api/admin/users", requireAdmin, async (_req, res) => {
  try {
    const [users, plans] = await Promise.all([store.listAllUsers(), store.listAllPlans()]);
    const planByUser = new Map();
    for (const p of plans) {
      if (p.userId) planByUser.set(String(p.userId), p);
    }

    const enriched = users.map((u) => {
      const plan = planByUser.get(String(u._id));
      return {
        id: u._id,
        name: u.name,
        email: u.email,
        phone: u.phone || "",
        role: u.role,
        weddingDetails: u.weddingDetails || {},
        loginCount: u.loginCount || 0,
        lastLoginAt: u.lastLoginAt || u.updatedAt || u.createdAt,
        loginHistory: u.loginHistory || [],
        createdAt: u.createdAt,
        planSummary: plan
          ? {
              couple: plan.couple,
              city: plan.city,
              date: plan.date,
              budget: plan.budget,
              theme: plan.theme,
              savedCount: (plan.saved || []).length,
              eventsCount: (plan.events || []).length,
              guestsCount: (plan.guests || []).length,
              expensesCount: (plan.expenses || []).length,
              quotesCount: (plan.quotes || []).length,
              conciergeRequested: !!plan.conciergeRequested
            }
          : null
      };
    });

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete("/api/admin/users/:id", requireAdmin, async (req, res) => {
  try {
    const deleted = await store.deleteUserById(req.params.id);
    if (!deleted) return res.status(404).json({ error: "User not found." });
    res.json({ message: "User and associated wedding plan deleted." });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// --- ADMIN VENDOR CRUD ---
app.post("/api/admin/vendors", requireAdmin, async (req, res) => {
  try {
    const vendor = await store.createVendor({
      name: req.body.name,
      cat: req.body.cat || "Venue",
      city: req.body.city || "Jaipur",
      rating: Number(req.body.rating) || 4.7,
      base: Number(req.body.base) || 100000,
      themes: Array.isArray(req.body.themes) ? req.body.themes : ["Royal Heritage"],
      pk: Array.isArray(req.body.pk) ? req.body.pk : [],
      verified: req.body.verified !== undefined ? Boolean(req.body.verified) : true,
      tagline: req.body.tagline || "",
      exp: req.body.exp || "5+ yrs",
      verifiedPoints: Array.isArray(req.body.verifiedPoints) ? req.body.verifiedPoints : [],
      image: req.body.image || ""
    });
    res.status(201).json(vendor);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/admin/vendors/:id", requireAdmin, async (req, res) => {
  try {
    const vendor = await store.updateVendor(req.params.id, req.body);
    if (!vendor) return res.status(404).json({ error: "Vendor not found." });
    res.json(vendor);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/admin/vendors/:id", requireAdmin, async (req, res) => {
  try {
    const deleted = await store.deleteVendor(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Vendor not found." });
    res.json({ message: "Vendor deleted.", vendorId: deleted.vendorId });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// --- ADMIN PAGE CONTENT CMS ROUTES ---
app.put("/api/admin/content/site", requireAdmin, async (req, res) => {
  try {
    const content = await store.savePageContent((c) => {
      if (req.body.hero) c.hero = { ...(c.hero || {}), ...req.body.hero };
      if (req.body.studioSpotlight) c.studioSpotlight = { ...(c.studioSpotlight || {}), ...req.body.studioSpotlight };
      if (req.body.vipBanner) c.vipBanner = { ...(c.vipBanner || {}), ...req.body.vipBanner };
      if (Array.isArray(req.body.categories)) c.categories = req.body.categories;
    });
    res.json(content);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post("/api/admin/content/stories", requireAdmin, async (req, res) => {
  try {
    const content = await store.savePageContent((c) => {
      const stories = c.stories || [];
      const nextId = stories.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;
      const item = {
        id: nextId,
        couple: req.body.couple || "New Couple",
        city: req.body.city || "Jaipur",
        venue: req.body.venue || "",
        theme: req.body.theme || "Royal Heritage",
        date: req.body.date || "2027",
        guests: Number(req.body.guests) || 250,
        spendTier: req.body.spendTier || "₹20L",
        accent: req.body.accent || "#7a1d36",
        quote: req.body.quote || "",
        ceremonies: Array.isArray(req.body.ceremonies) ? req.body.ceremonies : [],
        vendorsUsed: Array.isArray(req.body.vendorsUsed) ? req.body.vendorsUsed : [],
        image: req.body.image || ""
      };
      c.stories = [item, ...stories];
    });
    res.status(201).json(content.stories);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/admin/content/stories/:id", requireAdmin, async (req, res) => {
  try {
    const targetId = String(req.params.id);
    const content = await store.savePageContent((c) => {
      c.stories = (c.stories || []).map((st) =>
        String(st.id) === targetId ? { ...st, ...req.body, id: st.id } : st
      );
    });
    res.json(content.stories);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/admin/content/stories/:id", requireAdmin, async (req, res) => {
  try {
    const targetId = String(req.params.id);
    const content = await store.savePageContent((c) => {
      c.stories = (c.stories || []).filter((st) => String(st.id) !== targetId);
    });
    res.json(content.stories);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post("/api/admin/content/muhurats", requireAdmin, async (req, res) => {
  try {
    const content = await store.savePageContent((c) => {
      const muhurats = c.muhurats || [];
      const item = {
        id: `m${Date.now()}`,
        date: req.body.date || "2027-05-10",
        day: req.body.day || "Monday",
        nakshatra: req.body.nakshatra || "Rohini Nakshatra",
        tithi: req.body.tithi || "Shukla Tritiya",
        muhuratTime: req.body.muhuratTime || "06:00 PM - 11:00 PM",
        season: req.body.season || "Auspicious Season",
        tag: req.body.tag || "Shubh Muhurat",
        highlight: req.body.highlight || ""
      };
      c.muhurats = [...muhurats, item];
    });
    res.status(201).json(content.muhurats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/admin/content/muhurats/:id", requireAdmin, async (req, res) => {
  try {
    const targetId = String(req.params.id);
    const content = await store.savePageContent((c) => {
      c.muhurats = (c.muhurats || []).map((m) =>
        String(m.id) === targetId ? { ...m, ...req.body, id: m.id } : m
      );
    });
    res.json(content.muhurats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/admin/content/muhurats/:id", requireAdmin, async (req, res) => {
  try {
    const targetId = String(req.params.id);
    const content = await store.savePageContent((c) => {
      c.muhurats = (c.muhurats || []).filter((m) => String(m.id) !== targetId);
    });
    res.json(content.muhurats);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post("/api/admin/content/packages", requireAdmin, async (req, res) => {
  try {
    const content = await store.savePageContent((c) => {
      const pkgs = c.popularPackages || [];
      const nextId = pkgs.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;
      const priceNum = Number(req.body.price) || 100000;
      const item = {
        id: nextId,
        name: req.body.name || "New Package",
        category: req.body.category || "Venue",
        vendor: req.body.vendor || "",
        price: priceNum,
        priceFormatted: req.body.priceFormatted || `₹${priceNum.toLocaleString("en-IN")}`,
        selections: Number(req.body.selections) || 50,
        tag: req.body.tag || "Featured",
        desc: req.body.desc || ""
      };
      c.popularPackages = [item, ...pkgs];
    });
    res.status(201).json(content.popularPackages);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put("/api/admin/content/packages/:id", requireAdmin, async (req, res) => {
  try {
    const targetId = String(req.params.id);
    const content = await store.savePageContent((c) => {
      c.popularPackages = (c.popularPackages || []).map((p) =>
        String(p.id) === targetId ? { ...p, ...req.body, id: p.id } : p
      );
    });
    res.json(content.popularPackages);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete("/api/admin/content/packages/:id", requireAdmin, async (req, res) => {
  try {
    const targetId = String(req.params.id);
    const content = await store.savePageContent((c) => {
      c.popularPackages = (c.popularPackages || []).filter((p) => String(p.id) !== targetId);
    });
    res.json(content.popularPackages);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Start Server after DB init
async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🚀 SubhVivah Server running on http://localhost:${PORT} [${isMongoConnected() ? "MongoDB Atlas" : "Local JSON DB"}]`);
  });
}

start();
