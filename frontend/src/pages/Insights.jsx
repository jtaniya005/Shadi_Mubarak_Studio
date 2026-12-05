import { useState } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import Card from "../components/Card";
import Icon from "../components/Icons";
import VendorCard from "../components/VendorCard";
import { VENDORS, CAT_PLAN, POPULAR_PACKAGES, THEMES } from "../data/mockData";
import { inr, COL } from "../utils/helpers";

const THEME_MAPPING = {
  "Royal Heritage": { category: "Royal", desc: "Palatial courtyards, heritage lighting & regal grand stages" },
  "Floral Pastel": { category: "Traditional", desc: "Pastel florals, lotus mandaps & auspicious aesthetic" },
  "Minimal Modern": { category: "Minimalist", desc: "Contemporary architectural clean lines & neutral linens" },
  "Boho Garden": { category: "Destination", desc: "Emerald lawns, fairy-light canopies & sunset outdoor pheras" }
};

function Insights() {
  const { s, set, vendors, siteContent } = useStore();
  const allVendors = vendors && vendors.length > 0 ? vendors : VENDORS;
  const livePackages = siteContent?.popularPackages || POPULAR_PACKAGES;
  const [selectedCatFilter, setSelectedCatFilter] = useState("All");

  const totalBudget = s.budget || 1500000;
  const totalSpent = (s.expenses || []).reduce((a, e) => a + e.amt, 0);
  const remainingBudget = Math.max(totalBudget - totalSpent, 0);
  const spentPercent = Math.min(Math.round((totalSpent / totalBudget) * 100), 100);

  // 1. PREFERRED WEDDING THEMES ANALYSIS
  const themeScores = {};
  THEMES.forEach((t) => {
    themeScores[t] = 0;
  });

  // Base preference from user profile
  if (s.theme && themeScores[s.theme] !== undefined) {
    themeScores[s.theme] += 50; // Active chosen theme
  }

  // Affinity from shortlisted / saved vendors
  const savedSet = new Set((s.saved || []).map(String));
  (s.saved || []).forEach((id) => {
    const v = allVendors.find((x) => String(x.id) === String(id));
    if (v && v.themes) {
      v.themes.forEach((t) => {
        if (themeScores[t] !== undefined) {
          themeScores[t] += 25;
        }
      });
    }
  });

  const maxThemeScore = Math.max(...Object.values(themeScores), 1);
  const themesData = Object.entries(themeScores)
    .sort((a, b) => b[1] - a[1])
    .map(([k, score], i) => {
      const info = THEME_MAPPING[k] || { category: "Custom", desc: "" };
      const percent = Math.min(Math.round((score / maxThemeScore) * 100), 100);
      return {
        themeName: k,
        specName: info.category,
        desc: info.desc,
        score: percent,
        isCurrent: k === s.theme,
        color: COL[i % COL.length]
      };
    });

  // 2. FREQUENTLY VIEWED VENDOR TYPES
  const defaultCats = { Venue: 2, Decor: 3, Catering: 1, Photography: 2 };
  const currentViews = { ...defaultCats, ...(s.views || {}) };
  const totalViews = Object.values(currentViews).reduce((a, b) => a + b, 0) || 1;

  const viewsData = Object.entries(currentViews)
    .sort((a, b) => b[1] - a[1])
    .map(([k, v], i) => ({
      category: k,
      count: v,
      percentage: Math.round((v / totalViews) * 100),
      isTop: i === 0,
      color: i === 0 ? "var(--teal)" : "var(--plum-deep)"
    }));

  const topViewedCategory = viewsData[0]?.category || "Decor";

  // 3. BUDGET ALLOCATION PATTERNS & ALERTS
  const budgetCategories = Object.keys(CAT_PLAN).map((cat) => {
    const allocatedRatio = CAT_PLAN[cat] / 100;
    const allocatedAmt = Math.round(totalBudget * allocatedRatio);
    const catSpent = (s.expenses || [])
      .filter((e) => e.cat === cat)
      .reduce((a, e) => a + e.amt, 0);
    const usagePercent = allocatedAmt > 0 ? Math.round((catSpent / allocatedAmt) * 100) : 0;
    const isOverLimit = usagePercent >= 100;
    const isNearLimit = usagePercent >= 80 && !isOverLimit;

    return {
      category: cat,
      benchmarkPercent: CAT_PLAN[cat],
      allocatedAmt,
      catSpent,
      remaining: allocatedAmt - catSpent,
      usagePercent,
      isNearLimit,
      isOverLimit
    };
  });

  // Filter alerts for categories nearing limit (>80%) or exceeding (>=100%)
  const budgetAlerts = budgetCategories.filter((c) => c.isNearLimit || c.isOverLimit);

  // 4. POPULAR SERVICE PACKAGES
  const displayedPackages = livePackages.filter(
    (p) => selectedCatFilter === "All" || p.category === selectedCatFilter
  );

  // 5. SUGGESTED VENDORS BY PREFERENCES
  // Recommend vendors based on: city, budget, preferred category, and saved theme
  const estCateringGuests = Math.max(250, (s.guests || []).length);
  const suggestedVendors = allVendors.filter((v) => !savedSet.has(String(v.id)))
    .map((v) => {
      let score = 0;
      const matchReasons = [];

      // City preference
      if (v.city === s.city) {
        score += 35;
        matchReasons.push(`Matches your wedding destination (${v.city})`);
      }

      // Theme preference
      if (v.themes && v.themes.includes(s.theme)) {
        score += 30;
        matchReasons.push(`Aligns with your chosen ${s.theme} theme`);
      }

      // Frequently viewed category preference
      if (v.cat === topViewedCategory) {
        score += 20;
        matchReasons.push(`Matches frequently viewed category (${v.cat})`);
      }

      // Budget check (for Catering, multiply per-plate base by estimated wedding guest count)
      const catBudget = (CAT_PLAN[v.cat] ? CAT_PLAN[v.cat] / 100 : 0.2) * totalBudget;
      const estimatedVendorCost = v.cat === "Catering" ? v.base * estCateringGuests : v.base;
      if (estimatedVendorCost <= catBudget) {
        score += 15;
        matchReasons.push(
          v.cat === "Catering"
            ? `Estimated ${estCateringGuests}-guest catering (${inr(estimatedVendorCost)}) fits your Catering budget`
            : `Base pricing fits your ${v.cat} budget allocation`
        );
      }

      // Quality checks
      if (v.verified) {
        score += 10;
        matchReasons.push("Verified Studio Partner with audited quality guarantee");
      }
      if (v.rating >= 4.7) {
        score += 10;
        matchReasons.push(`High customer satisfaction rating (${v.rating}★)`);
      }

      return {
        vendor: v,
        score: Math.min(99, score),
        matchReasons
      };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return (
    <div className="insights-page" style={{ paddingBottom: "40px" }}>
      {/* Header */}
      <div style={{ marginBottom: "24px" }}>
        <div
          style={{
            display: "inline-block",
            background: "rgba(214, 150, 35, 0.15)",
            color: "var(--plum-deep)",
            padding: "4px 12px",
            borderRadius: "6px",
            fontSize: "0.78rem",
            fontWeight: 700,
            marginBottom: "8px",
            letterSpacing: "0.6px"
          }}
        >
          PERSONALIZED WEDDING INSIGHTS
        </div>
        <h1 style={{ fontSize: "1.95rem", margin: "0 0 6px" }}>Wedding Styling &amp; Vendor Insights</h1>
        <p className="muted" style={{ fontSize: "0.95rem", margin: 0, maxWidth: "780px", lineHeight: "1.55" }}>
          Tailored vendor recommendations, category budget benchmarks, and aesthetic alignment curated around your celebration profile.
        </p>
      </div>

      {/* Quick Profile Context Bar */}
      <div
        style={{
          background: "var(--card)",
          border: "1px solid var(--border)",
          borderRadius: "12px",
          padding: "14px 18px",
          marginBottom: "24px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.03)"
        }}
      >
        <div style={{ display: "flex", gap: "20px", flexWrap: "wrap", alignItems: "center" }}>
          <div>
            <small className="muted" style={{ display: "block", fontSize: "0.75rem", textTransform: "uppercase" }}>Current Theme</small>
            <b style={{ color: "var(--plum-deep)", fontSize: "0.95rem" }}>{s.theme}</b>
          </div>
          <div style={{ borderLeft: "1px solid var(--border)", paddingLeft: "16px" }}>
            <small className="muted" style={{ display: "block", fontSize: "0.75rem", textTransform: "uppercase" }}>Destination City</small>
            <b style={{ color: "var(--plum-deep)", fontSize: "0.95rem" }}>{s.city}</b>
          </div>
          <div style={{ borderLeft: "1px solid var(--border)", paddingLeft: "16px" }}>
            <small className="muted" style={{ display: "block", fontSize: "0.75rem", textTransform: "uppercase" }}>Total Budget</small>
            <b style={{ color: "var(--plum-deep)", fontSize: "0.95rem" }}>{inr(totalBudget)}</b>
          </div>
          <div style={{ borderLeft: "1px solid var(--border)", paddingLeft: "16px" }}>
            <small className="muted" style={{ display: "block", fontSize: "0.75rem", textTransform: "uppercase" }}>Shortlisted</small>
            <b style={{ color: "var(--plum-deep)", fontSize: "0.95rem" }}>{(s.saved || []).length} Vendors</b>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <label htmlFor="theme-select" style={{ fontSize: "0.82rem", color: "var(--mut)" }}>Switch Theme:</label>
          <select
            id="theme-select"
            value={s.theme}
            onChange={(e) => set({ theme: e.target.value })}
            style={{ padding: "5px 10px", borderRadius: "6px", border: "1px solid var(--border)", fontSize: "0.85rem", background: "#fff" }}
          >
            {THEMES.map((t) => (
              <option key={t} value={t}>{t} ({THEME_MAPPING[t]?.category})</option>
            ))}
          </select>
        </div>
      </div>

      {/* Grid: Theme Affinity & Category Focus */}
      <div className="grid g2" style={{ marginBottom: "24px" }}>
        {/* Wedding Theme Affinity */}
        <Card title="Wedding Theme Affinity">
          <p className="muted" style={{ fontSize: "0.85rem", margin: "0 0 14px" }}>
            Matched from your selected aesthetic (<b>{s.theme}</b>) and shortlisted wedding partners:
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {themesData.map((td) => (
              <div key={td.themeName} style={{ background: td.isCurrent ? "rgba(214, 150, 35, 0.08)" : "transparent", padding: "8px 10px", borderRadius: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <b style={{ fontSize: "0.9rem", color: "var(--plum-deep)" }}>{td.themeName}</b>
                    <span style={{ fontSize: "0.72rem", background: "rgba(76, 21, 68, 0.08)", color: "var(--plum-deep)", padding: "2px 6px", borderRadius: "4px", fontWeight: 600 }}>
                      {td.specName}
                    </span>
                    {td.isCurrent && (
                      <span style={{ fontSize: "0.7rem", background: "var(--gold-rich)", color: "#fff", padding: "1px 6px", borderRadius: "4px", fontWeight: 700 }}>
                        Active Choice
                      </span>
                    )}
                  </div>
                  <b style={{ fontSize: "0.85rem", color: td.color }}>{td.score}% Match</b>
                </div>
                <div className="track" style={{ height: "7px", background: "#f0e8ee", borderRadius: "4px", overflow: "hidden" }}>
                  <div style={{ width: `${td.score}%`, background: td.color, height: "100%", borderRadius: "4px", transition: "width 0.4s ease" }} />
                </div>
                <small className="muted" style={{ display: "block", marginTop: "3px", fontSize: "0.75rem" }}>
                  {td.desc}
                </small>
              </div>
            ))}
          </div>
        </Card>

        {/* Category Exploration Breakdown */}
        <Card title="Category Interest Breakdown">
          <p className="muted" style={{ fontSize: "0.85rem", margin: "0 0 14px" }}>
            Based on the vendor profiles you explore most often. Current top focus: <b style={{ color: "var(--teal)" }}>{topViewedCategory}</b>.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {viewsData.map((vd) => (
              <div key={vd.category} style={{ background: vd.isTop ? "rgba(20, 107, 90, 0.06)" : "transparent", padding: "8px 10px", borderRadius: "8px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <b style={{ fontSize: "0.9rem", color: "var(--plum-deep)" }}>{vd.category}</b>
                    {vd.isTop && (
                      <span style={{ fontSize: "0.7rem", background: "var(--teal)", color: "#fff", padding: "1px 6px", borderRadius: "4px", fontWeight: 700 }}>
                        Top Focus
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: "0.85rem", fontWeight: 700, color: vd.color }}>
                    {vd.count} views ({vd.percentage}%)
                  </span>
                </div>
                <div className="track" style={{ height: "7px", background: "#f0e8ee", borderRadius: "4px", overflow: "hidden" }}>
                  <div style={{ width: `${vd.percentage}%`, background: vd.color, height: "100%", borderRadius: "4px", transition: "width 0.4s ease" }} />
                </div>
              </div>
            ))}
          </div>

          {/* Direct category shortcuts */}
          <div style={{ marginTop: "16px", paddingTop: "12px", borderTop: "1px dashed var(--border)" }}>
            <small className="muted" style={{ display: "block", marginBottom: "8px", fontSize: "0.78rem" }}>
              Jump directly to verified partners by category:
            </small>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              {["Venue", "Decor", "Photography", "Catering"].map((cat) => (
                <Link
                  key={cat}
                  to={`/vendors?cat=${cat}`}
                  className="btn ghost"
                  style={{ padding: "5px 10px", fontSize: "0.76rem", borderRadius: "999px" }}
                >
                  Explore {cat} →
                </Link>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Budget Allocation & Benchmarks */}
      <Card title="Budget Allocation & Category Benchmarks" style={{ marginBottom: "24px" }}>
        {/* KPI Summary Cards */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "12px", marginBottom: "20px" }}>
          <div style={{ background: "rgba(76, 21, 68, 0.05)", border: "1px solid rgba(76, 21, 68, 0.1)", padding: "12px 16px", borderRadius: "8px" }}>
            <small className="muted" style={{ display: "block", fontSize: "0.75rem" }}>TOTAL ALLOCATED</small>
            <b style={{ fontSize: "1.2rem", color: "var(--plum-deep)" }}>{inr(totalBudget)}</b>
          </div>
          <div style={{ background: "rgba(217, 59, 93, 0.05)", border: "1px solid rgba(217, 59, 93, 0.15)", padding: "12px 16px", borderRadius: "8px" }}>
            <small className="muted" style={{ display: "block", fontSize: "0.75rem" }}>TOTAL COMMITTED / SPENT</small>
            <b style={{ fontSize: "1.2rem", color: "#D93B5D" }}>{inr(totalSpent)} ({spentPercent}%)</b>
          </div>
          <div style={{ background: "rgba(20, 107, 90, 0.05)", border: "1px solid rgba(20, 107, 90, 0.15)", padding: "12px 16px", borderRadius: "8px" }}>
            <small className="muted" style={{ display: "block", fontSize: "0.75rem" }}>REMAINING BUDGET</small>
            <b style={{ fontSize: "1.2rem", color: "var(--teal)" }}>{inr(remainingBudget)}</b>
          </div>
        </div>

        {/* ALERTS FOR CATEGORIES NEARING LIMIT */}
        {budgetAlerts.length > 0 && (
          <div style={{ marginBottom: "20px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "8px" }}>
              <Icon name="alertTriangle" size={16} color="#D93B5D" />
              <b style={{ fontSize: "0.9rem", color: "#D93B5D" }}>Automated Category Limit Alerts</b>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {budgetAlerts.map((b) => (
                <div
                  key={b.category}
                  style={{
                    background: b.isOverLimit ? "rgba(217, 59, 93, 0.1)" : "rgba(214, 150, 35, 0.12)",
                    borderLeft: `4px solid ${b.isOverLimit ? "#D93B5D" : "var(--gold-rich)"}`,
                    padding: "10px 14px",
                    borderRadius: "6px",
                    fontSize: "0.85rem",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "8px"
                  }}
                >
                  <div>
                    <b>{b.category} Budget Notice:</b> Currently at <b>{b.usagePercent}%</b> of recommended allocation ({inr(b.catSpent)} of {inr(b.allocatedAmt)}).
                  </div>
                  <span style={{ fontSize: "0.75rem", fontWeight: 700, color: b.isOverLimit ? "#D93B5D" : "#8A5600" }}>
                    {b.isOverLimit ? "Over Allocation" : `Buffer Remaining: ${inr(b.remaining)}`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Category Breakdown Table */}
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.85rem" }}>
            <thead>
              <tr style={{ borderBottom: "2px solid var(--border)", textAlign: "left", color: "var(--mut)" }}>
                <th style={{ padding: "8px 6px" }}>Category</th>
                <th style={{ padding: "8px 6px" }}>Benchmark %</th>
                <th style={{ padding: "8px 6px" }}>Allocated Budget</th>
                <th style={{ padding: "8px 6px" }}>Actual Expenses</th>
                <th style={{ padding: "8px 6px" }}>Budget Utilization</th>
                <th style={{ padding: "8px 6px" }}>Health Status</th>
              </tr>
            </thead>
            <tbody>
              {budgetCategories.map((bc) => (
                <tr key={bc.category} style={{ borderBottom: "1px solid var(--border)" }}>
                  <td style={{ padding: "10px 6px", fontWeight: 700, color: "var(--plum-deep)" }}>{bc.category}</td>
                  <td style={{ padding: "10px 6px" }}>{bc.benchmarkPercent}%</td>
                  <td style={{ padding: "10px 6px" }}>{inr(bc.allocatedAmt)}</td>
                  <td style={{ padding: "10px 6px", fontWeight: 600 }}>{inr(bc.catSpent)}</td>
                  <td style={{ padding: "10px 6px", minWidth: "140px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <div className="track" style={{ flex: 1, height: "6px", background: "#f0e8ee", borderRadius: "3px", overflow: "hidden" }}>
                        <div
                          style={{
                            width: `${Math.min(bc.usagePercent, 100)}%`,
                            background: bc.usagePercent >= 80 ? "#D93B5D" : "var(--teal)",
                            height: "100%"
                          }}
                        />
                      </div>
                      <span style={{ fontSize: "0.78rem", fontWeight: 700, minWidth: "35px" }}>{bc.usagePercent}%</span>
                    </div>
                  </td>
                  <td style={{ padding: "10px 6px" }}>
                    {bc.isOverLimit ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "#B91C1C", background: "#FEF2F2", padding: "3px 9px", borderRadius: "999px", fontWeight: 700, fontSize: "0.73rem" }}>Over Limit</span>
                    ) : bc.isNearLimit ? (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "#8A5600", background: "#FEF5E1", padding: "3px 9px", borderRadius: "999px", fontWeight: 700, fontSize: "0.73rem" }}>Nearing Limit</span>
                    ) : (
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 4, color: "#0B5547", background: "#E4F5F1", padding: "3px 9px", borderRadius: "999px", fontWeight: 700, fontSize: "0.73rem" }}>On Track</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Curated Wedding Service Packages */}
      <Card title="Curated Wedding Packages" style={{ marginBottom: "24px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
          <p className="muted" style={{ margin: 0, fontSize: "0.85rem" }}>
            Most booked wedding packages across India based on transparent pricing and couple demand:
          </p>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
            {["All", "Venue", "Decor", "Photography", "Catering"].map((c) => (
              <button
                key={c}
                className={`btn ghost ${selectedCatFilter === c ? "on" : ""}`}
                onClick={() => setSelectedCatFilter(c)}
                style={{ padding: "3px 10px", fontSize: "0.78rem", borderRadius: "20px" }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "14px" }}>
          {displayedPackages.map((pkg, idx) => (
            <div
              key={pkg.id}
              style={{
                border: "1px solid var(--border)",
                borderRadius: "10px",
                padding: "14px",
                background: "#FAF7F5",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                position: "relative"
              }}
            >
              <div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "6px" }}>
                  <span style={{ fontSize: "0.72rem", background: "rgba(76, 21, 68, 0.08)", color: "var(--plum-deep)", padding: "2px 8px", borderRadius: "4px", fontWeight: 700 }}>
                    {pkg.category}
                  </span>
                  <span style={{ fontSize: "0.72rem", background: "rgba(214, 150, 35, 0.2)", color: "#8A5600", padding: "2px 8px", borderRadius: "4px", fontWeight: 700 }}>
                    {pkg.tag}
                  </span>
                </div>
                <h4 style={{ margin: "4px 0 2px", fontSize: "0.98rem", color: "var(--plum-deep)" }}>{pkg.name}</h4>
                <small className="muted" style={{ display: "block", marginBottom: "8px" }}>Provider: {pkg.vendor}</small>
                <p style={{ fontSize: "0.8rem", color: "#555", margin: "0 0 12px", lineHeight: "1.4" }}>{pkg.desc}</p>
              </div>

              <div style={{ borderTop: "1px solid rgba(0,0,0,0.06)", paddingTop: "10px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                  <b style={{ fontSize: "1rem", color: "var(--plum-deep)" }}>{pkg.priceFormatted}</b>
                  <span style={{ fontSize: "0.78rem", fontWeight: 700, color: "var(--teal)" }}>
                    {pkg.selections} Couple Bookings
                  </span>
                </div>
                <div className="track" style={{ height: "5px", background: "#e8dfe5", borderRadius: "3px", overflow: "hidden" }}>
                  <div style={{ width: `${Math.min(100, Math.round((pkg.selections / 150) * 100))}%`, background: "var(--gold-rich)", height: "100%" }} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Recommended Partners */}
      <Card title={`Recommended Partners for ${s.city} · ${s.theme}`}>
        <p className="muted" style={{ margin: "0 0 16px", fontSize: "0.85rem", lineHeight: "1.45" }}>
          Handpicked partners aligned with your destination city, budget comfort zone, and chosen aesthetic.
        </p>

        <div className="grid g3">
          {suggestedVendors.map(({ vendor, score, matchReasons }) => (
            <div key={vendor.id} style={{ display: "flex", flexDirection: "column" }}>
              <VendorCard v={vendor} />

              <div
                style={{
                  background: "#F5F8F7",
                  border: "1px solid #D1E5E1",
                  borderRadius: "12px",
                  padding: "12px 14px",
                  marginTop: "10px",
                  marginBottom: "16px",
                  fontSize: "0.78rem"
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                  <b style={{ color: "var(--teal)", display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <Icon name="sparkles" size={13} color="var(--teal)" />
                    <span>Why This Matches You:</span>
                  </b>
                  <span style={{ background: "var(--teal)", color: "#fff", padding: "1px 6px", borderRadius: "4px", fontSize: "0.7rem", fontWeight: 700 }}>
                    {score}% Match
                  </span>
                </div>
                <ul style={{ margin: 0, paddingLeft: "16px", color: "#333", lineHeight: "1.45" }}>
                  {matchReasons.map((reason, rIdx) => (
                    <li key={rIdx} style={{ marginBottom: "3px" }}>{reason}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

export default Insights;
