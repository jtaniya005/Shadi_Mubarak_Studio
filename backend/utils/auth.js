import crypto from "crypto";

const getSecret = () => process.env.AUTH_SECRET || "subhvivah_fallback_secret_2026";

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt$${salt}$${derived}`;
}

export function verifyPassword(password, storedPassword) {
  if (!password || !storedPassword) return false;
  if (storedPassword.startsWith("scrypt$")) {
    const [, salt, originalHash] = storedPassword.split("$");
    if (!salt || !originalHash) return false;
    const derived = crypto.scryptSync(password, salt, 64).toString("hex");
    const a = Buffer.from(derived, "hex");
    const b = Buffer.from(originalHash, "hex");
    return a.length === b.length && crypto.timingSafeEqual(a, b);
  }
  // Backward-compatible fallback for any legacy plain-text user records
  const a = Buffer.from(String(password));
  const b = Buffer.from(String(storedPassword));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function safeEqual(aStr, bStr) {
  const a = Buffer.from(String(aStr || ""));
  const b = Buffer.from(String(bStr || ""));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function signToken(payload, expiresInSeconds = 60 * 60 * 24 * 7) {
  const data = {
    ...payload,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + expiresInSeconds
  };
  const encoded = Buffer.from(JSON.stringify(data)).toString("base64url");
  const sig = crypto.createHmac("sha256", getSecret()).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyToken(token) {
  try {
    if (!token || typeof token !== "string" || !token.includes(".")) return null;
    const [encoded, sig] = token.split(".");
    const expectedSig = crypto.createHmac("sha256", getSecret()).update(encoded).digest("base64url");
    if (!safeEqual(sig, expectedSig)) return null;
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8"));
    if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function extractBearer(req) {
  const header = req.headers.authorization || "";
  if (header.startsWith("Bearer ")) {
    return header.slice(7).trim();
  }
  return null;
}

export function requireUser(req, res, next) {
  const token = extractBearer(req);
  const payload = verifyToken(token);
  if (!payload || !payload.userId) {
    return res.status(401).json({ error: "Authentication required. Please sign in." });
  }
  req.user = payload;
  next();
}

export function optionalUser(req, _res, next) {
  const token = extractBearer(req);
  const payload = verifyToken(token);
  if (payload && payload.userId) {
    req.user = payload;
  }
  next();
}

export function requireAdmin(req, res, next) {
  const token = extractBearer(req);
  const payload = verifyToken(token);
  const expectedEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  if (
    !payload ||
    payload.role !== "admin" ||
    !expectedEmail ||
    (payload.email || "").toLowerCase() !== expectedEmail
  ) {
    return res.status(401).json({ error: "Unauthorized admin access." });
  }
  req.admin = payload;
  next();
}
