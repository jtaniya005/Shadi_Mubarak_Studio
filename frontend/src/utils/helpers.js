export const inr = (n) => {
  const num = Number(n);
  if (!Number.isFinite(num)) return "₹0";
  const sign = num < 0 ? "-" : "";
  const abs = Math.abs(num);
  return `${sign}₹${abs >= 100000 ? `${(abs / 100000).toFixed(abs % 100000 ? 1 : 0)}L` : abs.toLocaleString("en-IN")}`;
};

export const days = (d) => {
  if (!d) return 0;
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return 0;
  return Math.max(0, Math.ceil((dt - new Date()) / 864e5));
};

export const formatDate = (d, options = { day: "numeric", month: "short", year: "numeric" }, fallback = "Date TBD") => {
  if (!d) return fallback;
  const dt = new Date(d);
  if (Number.isNaN(dt.getTime())) return fallback;
  return dt.toLocaleDateString("en-IN", options);
};

let counter = Date.now();
export const newId = () => ++counter;
export const COL = ["#6B2D5C", "#E8A33D", "#1F7A6D", "#D8466F", "#4B5BA6", "#9AA0A6"];

const TONES = ["plum", "teal", "rose", "gold"];
export const toneForId = (id) => {
  const num = Number(id);
  if (Number.isFinite(num)) return TONES[Math.abs(num) % TONES.length];
  const str = String(id || "");
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) hash = (hash * 31 + str.charCodeAt(i)) | 0;
  return TONES[Math.abs(hash) % TONES.length];
};
