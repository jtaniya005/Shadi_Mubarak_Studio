import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import Card from "../components/Card";
import Icon from "../components/Icons";
import Progress from "../components/Progress";
import { THEMES, VENDORS, SHUBH_MUHURATS } from "../data/mockData";
import { inr, days, formatDate } from "../utils/helpers";

function Dashboard({ onOpenVip }) {
  const { s, set, vendors, siteContent } = useStore();
  const allVendors = vendors || VENDORS;
  const liveMuhurats = siteContent?.muhurats || SHUBH_MUHURATS;
  const spent = s.expenses.reduce((a, e) => a + e.amt, 0);
  const all = s.events.flatMap((e) => e.tasks);
  const done = all.filter((t) => t.done).length;
  const next = [...s.events].sort((a, b) => (a.date || "").localeCompare(b.date || ""))[0];

  // Dream Wedding Matcher states
  const BUDGET_TIERS = [1000000, 1500000, 2500000, 4500000];
  const nearestTier = (b) =>
    BUDGET_TIERS.reduce((best, cur) => (Math.abs(cur - (b || 1500000)) < Math.abs(best - (b || 1500000)) ? cur : best), 1500000);

  const [matchCity, setMatchCity] = useState(s.city || "Jaipur");
  const [matchVibe, setMatchVibe] = useState(s.theme || "Floral Pastel");
  const [matchGuests, setMatchGuests] = useState(250);
  const [matchBudget, setMatchBudget] = useState(() => nearestTier(s.budget));
  const [matcherApplied, setMatcherApplied] = useState(false);

  useEffect(() => {
    if (s.city) setMatchCity(s.city);
    if (s.theme) setMatchVibe(s.theme);
    if (s.budget) setMatchBudget(nearestTier(s.budget));
  }, [s.city, s.theme, s.budget]);

  // Match calculations
  const estVenue = Math.round(matchBudget * 0.35);
  const estCatering = Math.round(matchGuests * (matchCity === "Delhi" ? 1100 : 1400));
  const estDecor = Math.round(matchBudget * 0.18);
  const estPhoto = Math.round(matchBudget * 0.12);
  const estTotal = estVenue + estCatering + estDecor + estPhoto;

  const applyMatcherToBudget = () => {
    set({
      budget: matchBudget,
      theme: matchVibe,
      city: matchCity
    });
    setMatcherApplied(true);
    setTimeout(() => setMatcherApplied(false), 2500);
  };

  return (
    <>
      {/* Studio Quick Links */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px", flexWrap: "wrap", gap: "10px" }}>
        <span style={{ fontWeight: 700, color: "var(--plum-deep)", fontSize: "0.92rem", letterSpacing: "0.2px" }}>
          Wedding Planning Studio
        </span>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <Link to="/planner" className="btn ghost" style={{ padding: "6px 14px", fontSize: "0.82rem", display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Icon name="planner" size={14} />
            <span>Ceremony Planner &amp; Seating</span>
          </Link>
          <Link to="/insights" className="btn ghost" style={{ padding: "6px 14px", fontSize: "0.82rem", display: "inline-flex", alignItems: "center", gap: 6 }}>
            <Icon name="insights" size={14} />
            <span>Styling &amp; Budget Insights</span>
          </Link>
        </div>
      </div>

      {/* Vendor Partner Role Banner */}
      {s.currentUser?.role === "vendor" && (
        <div
          style={{
            background: "linear-gradient(135deg, rgba(76, 21, 68, 0.08), rgba(232, 171, 48, 0.14))",
            border: "1px solid var(--line-gold)",
            borderRadius: "14px",
            padding: "16px 20px",
            marginBottom: "18px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "12px"
          }}
        >
          <div>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: "0.75rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.8px", color: "var(--plum)" }}>
              <Icon name="sparkles" size={13} color="var(--gold-rich)" />
              <span>Vendor Partner Account</span>
            </div>
            <h3 style={{ margin: "4px 0 2px", color: "var(--plum-deep)", fontSize: "1.05rem" }}>
              Welcome, {s.currentUser.name || "Partner Studio"}
            </h3>
            <p className="muted" style={{ margin: 0, fontSize: "0.84rem" }}>
              Browse live listings across {allVendors.length} studio partners or track submitted client quotations ({s.quotes.length}). Contact our Vivah Director team to update verified listings &amp; rate cards.
            </p>
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <Link to="/vendors" className="btn ghost" style={{ padding: "7px 14px", fontSize: "0.82rem" }}>
              View Directory
            </Link>
            <button className="btn" onClick={onOpenVip} style={{ padding: "7px 14px", fontSize: "0.82rem" }}>
              Partner Concierge
            </button>
          </div>
        </div>
      )}

      {/* Executive Command Header */}
      <div className="dashboard-exec-hero">
        <div className="exec-hero-top">
          <div>
            <div className="exec-hero-tag" style={{ display: "inline-flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                <Icon name="sparkles" size={13} color="var(--gold-rich)" />
                <span>Private Wedding Workspace</span>
              </span>
            </div>
            <h1 className="exec-hero-title">
              Your Wedding Planning Studio
            </h1>
            <p className="exec-hero-desc">
              Manage your ceremony dates, theme aesthetic, budget allocations, shortlisted partners, and family checklists in one place.
            </p>
          </div>

          <div className="exec-theme-strip">
            <span style={{ fontSize: "0.78rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.8px", color: "var(--plum)" }}>
              Theme Vibe:
            </span>
            <div className="chips" role="radiogroup" aria-label="Wedding theme">
              {THEMES.map((t) => (
                <button
                  key={t}
                  role="radio"
                  aria-checked={s.theme === t}
                  className={`chip ${s.theme === t ? "on" : ""}`}
                  onClick={() => set({ theme: t })}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4-KPI Executive Metric Strip */}
        <div className="exec-kpi-grid">
          {/* KPI 1: Ceremony Date & Days Remaining */}
          <div className="exec-kpi-card">
            <span className="exec-kpi-label">
              <Icon name="diya" size={13} color="var(--gold-rich)" />
              <span>Ceremony Date</span>
            </span>
            <div className="exec-kpi-val" style={{ fontSize: "1.05rem" }}>
              {formatDate(s.date)}
            </div>
            <div className="exec-kpi-sub">
              <span style={{ color: "var(--gold)", fontWeight: 700 }}>{days(s.date)} days away</span>
              <span>&bull;</span>
              <input
                type="date"
                aria-label="Change wedding date"
                value={s.date}
                className="exec-date-input"
                onChange={(e) => set({ date: e.target.value })}
                title="Click to update wedding date"
              />
            </div>
          </div>

          {/* KPI 2: Celebration Title */}
          <div className="exec-kpi-card">
            <span className="exec-kpi-label">
              <Icon name="sparkles" size={13} color="var(--gold-rich)" />
              <span>Celebration</span>
            </span>
            <input
              type="text"
              value={s.couple}
              onChange={(e) => set({ couple: e.target.value })}
              className="exec-couple-input"
              title="Click to edit couple / celebration name"
              placeholder="e.g. Royal Wedding Celebration"
            />
            <div className="exec-kpi-sub">
              <span>City: <b>{s.city || "Jaipur"}</b></span>
              <span>&bull;</span>
              <span>{s.theme}</span>
            </div>
          </div>

          {/* KPI 3: Budget Status */}
          <div className="exec-kpi-card">
            <span className="exec-kpi-label">
              <Icon name="gem" size={13} color="var(--gold-rich)" />
              <span>Budget Status</span>
            </span>
            <div className="exec-kpi-val">{inr(s.budget)}</div>
            <div className="exec-kpi-sub">
              <span>{inr(spent)} committed</span>
              <span>({Math.round((spent / (s.budget || 1)) * 100)}%)</span>
            </div>
          </div>

          {/* KPI 4: VIP Concierge */}
          <div
            className="exec-kpi-card"
            style={{ cursor: "pointer", border: "1px solid var(--line-gold)", background: "linear-gradient(135deg, #fff 0%, #fffcf5 100%)" }}
            onClick={onOpenVip}
          >
            <span className="exec-kpi-label" style={{ color: "var(--gold)" }}>
              <Icon name="crown" size={13} color="var(--gold-rich)" />
              <span>VIP Vivah Concierge</span>
            </span>
            <div className="exec-kpi-val" style={{ fontSize: "1rem", color: "var(--gold)" }}>
              {s.conciergeRequested ? "Director Active" : "Book Vivah Director"}
            </div>
            <div className="exec-kpi-sub">
              <span style={{ color: "var(--teal)", fontWeight: 700 }}>
                {s.conciergeRequested ? s.conciergeDetails?.director?.name || "Senior Director" : "Complimentary 1-on-1"}
              </span>
              <span>&rarr;</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dream Wedding Matcher & Cost Estimator */}
      <div className="matcher-box">
        <div className="matcher-header">
          <div>
            <h3 style={{ margin: 0, color: "var(--plum-deep)", display: "flex", alignItems: "center", gap: 8 }}>
              <Icon name="sparkles" size={18} color="var(--gold-rich)" />
              <span>Wedding Budget &amp; Cost Estimator</span>
            </h3>
            <p className="muted" style={{ margin: "2px 0 0", fontSize: "0.85rem" }}>
              Choose your destination, aesthetic, and guest count for instant category budget benchmarks.
            </p>
          </div>
          <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#8A5600", background: "var(--bg-warm)", padding: "4px 12px", borderRadius: "999px" }}>
            Budget Estimator
          </span>
        </div>

        <div className="matcher-fields">
          <div className="field-wrap">
            <label>Destination City</label>
            <select value={matchCity} onChange={(e) => setMatchCity(e.target.value)}>
              {["Jaipur", "Udaipur", "Delhi", "Goa", "Mumbai"].map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div className="field-wrap">
            <label>Ceremony Vibe</label>
            <select value={matchVibe} onChange={(e) => setMatchVibe(e.target.value)}>
              {THEMES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="field-wrap">
            <label>Guest Count</label>
            <select value={matchGuests} onChange={(e) => setMatchGuests(+e.target.value)}>
              <option value={100}>Intimate (100 guests)</option>
              <option value={250}>Classic (250 guests)</option>
              <option value={400}>Grand (400 guests)</option>
              <option value={600}>Royal (600+ guests)</option>
            </select>
          </div>
          <div className="field-wrap">
            <label>Budget Range</label>
            <select value={matchBudget} onChange={(e) => setMatchBudget(+e.target.value)}>
              <option value={1000000}>₹10 Lakhs (Curated)</option>
              <option value={1500000}>₹15 Lakhs (Balanced)</option>
              <option value={2500000}>₹25 Lakhs (Premium)</option>
              <option value={4500000}>₹45 Lakhs (Luxury Royal)</option>
            </select>
          </div>
        </div>

        <div className="matcher-result">
          <div className="matcher-result-text">
            <b>Recommended Allocation for {matchGuests} Guests in {matchCity}:</b>
            <p>
              Venue: ~{inr(estVenue)} · Catering: ~{inr(estCatering)} · Decor: ~{inr(estDecor)} · Photo &amp; Film: ~{inr(estPhoto)}
            </p>
            {estTotal > matchBudget && (
              <small style={{ color: "var(--rose)", fontWeight: 600, display: "block", marginTop: "4px" }}>
                Note: Core estimates ({inr(estTotal)}) exceed {inr(matchBudget)} for {matchGuests} guests — consider a higher budget tier or smaller guest count.
              </small>
            )}
          </div>
          <button className="btn" onClick={applyMatcherToBudget}>
            {matcherApplied ? "✓ Applied to Your Studio!" : "Apply Benchmark to My Budget"}
          </button>
        </div>
      </div>

      {/* Shubh Muhurat Auspicious Calendar */}
      <Card
        title={
          <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Icon name="diya" size={20} color="var(--gold-rich)" />
            <span>Shubh Muhurat — Auspicious Vedic Wedding Dates</span>
          </span>
        }
        aside={<span className="muted" style={{ fontSize: "0.85rem" }}>Panchang 2027</span>}
        className="mb"
      >
        <p className="muted" style={{ margin: "0 0 10px", fontSize: "0.9rem" }}>
          Selected by renowned Vedic astrologers with high Guna and Nakshatra harmony. Click any date to sync your ceremony calendar!
        </p>
        <div className="muhurat-grid">
          {liveMuhurats.map((m) => {
            const isCurrent = s.date === m.date;
            return (
              <div key={m.id} className={`muhurat-card ${isCurrent ? "active-date" : ""}`}>
                <span className="muhurat-badge">{m.season}</span>
                <div className="muhurat-date">
                  {formatDate(m.date)}
                </div>
                <div className="muhurat-nakshatra" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
                  <Icon name="sparkles" size={12} color="var(--gold)" />
                  <span>{m.nakshatra}</span>
                </div>
                <div className="muhurat-time">
                  <b>{m.tithi}</b><br />
                  <span>{m.muhuratTime}</span>
                </div>
                <small style={{ color: "var(--mut)", fontSize: "0.76rem", marginBottom: "10px" }}>{m.highlight}</small>
                <button
                  className={`muhurat-btn ${isCurrent ? "selected" : ""}`}
                  onClick={() => set({ date: m.date })}
                >
                  {isCurrent ? "Active Wedding Date" : "Set as Wedding Date"}
                </button>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Core Planning Summary Grids */}
      <div className="grid g3">
        <Card title="Budget summary" aside={<Link to="/planner">Open Planner</Link>}>
          <div className="num">
            {inr(spent)} <small>of {inr(s.budget)}</small>
          </div>
          <Progress v={s.budget ? Math.min(100, (spent / s.budget) * 100) : 0} />
          <p className="muted" style={{ margin: "6px 0 0" }}>
            {inr(Math.max(0, (s.budget || 0) - spent))} remaining to allocate
          </p>
        </Card>

        <Card title="Milestones & Rituals" aside={<Link to="/planner">View Timeline</Link>}>
          <div className="num">
            {done}/{all.length} <small>tasks done</small>
          </div>
          <Progress v={all.length ? (done / all.length) * 100 : 0} />
          <p className="muted" style={{ margin: "6px 0 0" }}>
            Next: {next ? `${next.name}, ${formatDate(next.date, { day: "numeric", month: "short" })}` : "add a ceremony"}
          </p>
        </Card>

        <Card title="Saved vendors" aside={<Link to="/vendors">Explore All</Link>}>
          <div className="num">
            {s.saved.length} <small>shortlisted</small>
          </div>
          <p className="muted" style={{ margin: "6px 0 0" }}>
            {s.saved.map((id) => allVendors.find((v) => String(v.id) === String(id))?.name).filter(Boolean).join(", ") || "Nothing shortlisted yet"}
          </p>
        </Card>
      </div>

      {/* Planning Checklist */}
      <Card title="Ceremony Checklist & Next Rituals" className="mt">
        {s.events.map((e) =>
          e.tasks.map((t) => (
            <label key={`${e.id}-${t.id}`} className="check">
              <input
                type="checkbox"
                checked={t.done}
                onChange={() =>
                  set((o) => ({
                    events: o.events.map((x) =>
                      x.id === e.id
                        ? { ...x, tasks: x.tasks.map((y) => (y.id === t.id ? { ...y, done: !y.done } : y)) }
                        : x
                    )
                  }))
                }
              />
              <span className={t.done ? "strike" : ""}>{t.t}</span>
              <small className="muted">{e.name} · {t.who}</small>
            </label>
          ))
        )}
      </Card>

      {/* VIP Vivah Concierge Status / Promo Banner */}
      {s.conciergeRequested && s.conciergeDetails ? (
        <div className="vip-card-banner vip-active-banner">
          <div className="vip-banner-content">
            <div className="vip-banner-text">
              <span className="vip-active-tag">
                <span className="pulse-dot-green"></span>
                ACTIVE WHITE-GLOVE SUPPORT
              </span>
              <h3 style={{ display: "flex", alignItems: "center", gap: 8, margin: "6px 0 4px" }}>
                <Icon name="crown" size={22} color="var(--gold-rich)" />
                <span>Assigned Director: {s.conciergeDetails.director?.name || "Gayatri Sen"}</span>
              </h3>
              <p style={{ margin: "2px 0 10px", fontSize: "0.92rem", color: "#e8d5e6" }}>
                {s.conciergeDetails.director?.title} · Reference: <b>{s.conciergeDetails.refCode || "#VIP-ROYAL-7892"}</b> · Priority Hotline: <b>{s.conciergeDetails.director?.phone || "+91 98200 48291"}</b>
              </p>
              <small style={{ color: "var(--gold-soft)", fontSize: "0.8rem" }}>
                ✓ Palace rate cards &amp; verified contract audits are being prepared for {s.conciergeDetails.city || "Jaipur"}.
              </small>
            </div>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <button className="vip-btn" onClick={onOpenVip}>
                View VIP Dossier
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="vip-card-banner">
          <div className="vip-banner-content">
            <div className="vip-banner-text">
              <h3 style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <Icon name="crown" size={20} color="var(--gold-rich)" />
                <span>SubhVivah VIP Director Service</span>
              </h3>
              <p>
                Looking for bespoke palace sourcing, pandit alignment for rare nakshatras, or end-to-end luxury hospitality? Our Senior Wedding Directors handle every negotiation on your behalf.
              </p>
            </div>
            <button className="vip-btn" onClick={onOpenVip}>
              Schedule Private Consultation
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default Dashboard;
