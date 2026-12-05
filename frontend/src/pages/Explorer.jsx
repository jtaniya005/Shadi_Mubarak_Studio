import { useState, useMemo, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useStore } from "../context/StoreContext";
import Card from "../components/Card";
import Icon from "../components/Icons";
import VendorCard from "../components/VendorCard";
import { VENDORS, CATS, CAT_PLAN } from "../data/mockData";
import { inr } from "../utils/helpers";

function Explorer() {
  const { s, vendors } = useStore();
  const allVendors = vendors || VENDORS;
  const [searchParams, setSearchParams] = useSearchParams();
  const paramCat = searchParams.get("cat");
  const paramCity = searchParams.get("city");
  const paramShortlist = searchParams.get("shortlist") === "1";
  const paramBudget = Number(searchParams.get("budget")) || 0;
  const paramGuests = Number(searchParams.get("guests")) || 250;

  const [q, setQ] = useState("");
  const [cat, setCat] = useState(paramCat || "All");
  const [city, setCity] = useState(paramCity || "All");
  const [sort, setSort] = useState("rating");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [shortlistOnly, setShortlistOnly] = useState(paramShortlist);
  const [budgetCap, setBudgetCap] = useState(paramBudget);
  const [guestCount, setGuestCount] = useState(paramGuests);
  const [cmp, setCmp] = useState([]);

  useEffect(() => {
    setCat(paramCat || "All");
  }, [paramCat]);

  useEffect(() => {
    setCity(paramCity || "All");
  }, [paramCity]);

  useEffect(() => {
    setShortlistOnly(paramShortlist);
  }, [paramShortlist]);

  useEffect(() => {
    setBudgetCap(paramBudget);
    setGuestCount(paramGuests);
  }, [paramBudget, paramGuests]);

  const savedSet = useMemo(() => new Set((s.saved || []).map(String)), [s.saved]);

  const availableCities = useMemo(() => {
    const base = new Set(["Jaipur", "Udaipur", "Delhi", "Goa", "Mumbai"]);
    allVendors.forEach((v) => { if (v.city) base.add(v.city); });
    return ["All", ...Array.from(base)];
  }, [allVendors]);

  const list = useMemo(
    () =>
      allVendors.filter((v) => {
        if (cat !== "All" && v.cat !== cat) return false;
        if (city !== "All" && v.city !== city) return false;
        if (verifiedOnly && !v.verified) return false;
        if (shortlistOnly && !savedSet.has(String(v.id))) return false;
        if (budgetCap > 0) {
          const catShare = (CAT_PLAN[v.cat] ? CAT_PLAN[v.cat] / 100 : 0.35) * budgetCap;
          const estCost = v.cat === "Catering" ? v.base * guestCount : v.base;
          if (estCost > Math.max(catShare * 1.25, budgetCap * 0.45)) return false;
        }
        const query = q.trim().toLowerCase();
        if (!query) return true;
        return (
          (v.name || "").toLowerCase().includes(query) ||
          (v.tagline || "").toLowerCase().includes(query) ||
          (v.themes && v.themes.some((t) => (t || "").toLowerCase().includes(query)))
        );
      }).sort((a, b) => (sort === "rating" ? b.rating - a.rating : a.base - b.base)),
    [allVendors, q, cat, city, sort, verifiedOnly, shortlistOnly, savedSet, budgetCap, guestCount]
  );

  const resetAllFilters = () => {
    setQ("");
    setCat("All");
    setCity("All");
    setVerifiedOnly(false);
    setShortlistOnly(false);
    setBudgetCap(0);
    setSearchParams({});
  };

  const toggle = (id) =>
    setCmp((c) => (c.includes(id) ? c.filter((x) => x !== id) : c.length < 3 ? [...c, id] : c));
  const chosen = allVendors.filter((v) => cmp.includes(v.id));

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", flexWrap: "wrap", gap: "10px" }}>
        <div>
          <div style={{ display: "inline-block", background: "rgba(214, 150, 35, 0.15)", color: "var(--plum-deep)", padding: "3px 10px", borderRadius: "6px", fontSize: "0.8rem", fontWeight: 700, marginBottom: "6px" }}>
            CURATED VENDOR DIRECTORY
          </div>
          <h1>Vendor Directory</h1>
          <p className="muted" style={{ margin: "2px 0 0", fontSize: "0.95rem" }}>
            Discover verified heritage palaces, caterers, floral designers, and wedding filmmakers across India.
          </p>
        </div>
        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
          <button
            className={`btn ghost ${shortlistOnly ? "on" : ""}`}
            onClick={() => setShortlistOnly(!shortlistOnly)}
            style={{ borderRadius: "999px", display: "inline-flex", alignItems: "center", gap: 6 }}
          >
            <Icon name="heart" size={14} color={shortlistOnly ? "var(--rose)" : "currentColor"} />
            <span>{shortlistOnly ? `Shortlisted (${s.saved.length})` : `Shortlist (${s.saved.length})`}</span>
          </button>
          <button
            className={`btn ghost ${verifiedOnly ? "on" : ""}`}
            onClick={() => setVerifiedOnly(!verifiedOnly)}
            style={{ borderRadius: "999px", display: "inline-flex", alignItems: "center" }}
          >
            <Icon name="shield" size={14} style={{ marginRight: 6 }} />
            <span>{verifiedOnly ? "Showing Verified Only" : "Verified Partners Only"}</span>
          </button>
        </div>
      </div>

      <div className="filters">
        <input
          placeholder="Search by vendor name, style or cuisine..."
          aria-label="Search vendors"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
        <select aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)}>
          {["All", ...CATS].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select aria-label="City" value={city} onChange={(e) => setCity(e.target.value)}>
          {availableCities.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="rating">★ Highest Rating</option>
          <option value="price">₹ Starting Price</option>
        </select>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "14px 0", flexWrap: "wrap", gap: "8px" }}>
        <p className="muted" style={{ margin: 0, fontSize: "0.88rem" }}>
          Showing <b>{list.length}</b> vetted vendors · Tuned for your <b>{s.theme}</b> theme
        </p>
        <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
          {budgetCap > 0 && (
            <button
              type="button"
              className="btn ghost"
              onClick={() => setBudgetCap(0)}
              style={{ borderRadius: "999px", padding: "3px 10px", fontSize: "0.78rem" }}
              title="Clear budget filter"
            >
              Budget: {inr(budgetCap)} · {guestCount} guests ×
            </button>
          )}
          {verifiedOnly && (
            <small style={{ color: "var(--teal)", fontWeight: 600 }}>
              ✓ Verified audit includes physical location inspection &amp; price locking
            </small>
          )}
        </div>
      </div>

      <div className="grid g4">
        {list.map((v) => (
          <VendorCard key={v.id} v={v} compare={cmp.includes(v.id)} toggleCompare={toggle} />
        ))}
      </div>

      {list.length === 0 && (
        <div className="empty">
          <p>{shortlistOnly ? "You haven't shortlisted any vendors matching these filters yet." : "No vendors match the active search or filters."}</p>
          <button className="btn ghost" onClick={resetAllFilters}>
            Reset Filters
          </button>
        </div>
      )}

      {/* Comparison Matrix with SubhVivah Verified indicators */}
      <Card title={`Side-by-Side Comparison Matrix (${chosen.length}/3)`} className="mt">
        {chosen.length < 2 ? (
          <p className="muted" style={{ margin: 0 }}>
            Select 2 or 3 vendors using the <b>Compare</b> button on any vendor card to inspect pricing, packages, verified status, and themes side by side.
          </p>
        ) : (
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th>Attribute</th>
                  {chosen.map((v) => (
                    <th key={v.id}>{v.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Verification Status</td>
                  {chosen.map((v) => (
                    <td key={v.id}>
                      {v.verified ? (
                        <span className="verified-tag">✓ SubhVivah Verified™</span>
                      ) : (
                        <span style={{ color: "var(--mut)" }}>Standard Partner</span>
                      )}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td>Category</td>
                  {chosen.map((v) => (
                    <td key={v.id}><b>{v.cat}</b></td>
                  ))}
                </tr>
                <tr>
                  <td>City</td>
                  {chosen.map((v) => (
                    <td key={v.id}>{v.city}</td>
                  ))}
                </tr>
                <tr>
                  <td>Experience</td>
                  {chosen.map((v) => (
                    <td key={v.id}>{v.exp || "5+ yrs"}</td>
                  ))}
                </tr>
                <tr>
                  <td>Rating</td>
                  {chosen.map((v) => (
                    <td key={v.id}>★ {v.rating} / 5.0</td>
                  ))}
                </tr>
                <tr>
                  <td>Starting Price</td>
                  {chosen.map((v) => (
                    <td key={v.id} style={{ color: "var(--plum)", fontWeight: 700 }}>
                      {v.cat === "Catering" ? `₹${v.base}/plate` : inr(v.base)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td>Key Themes</td>
                  {chosen.map((v) => (
                    <td key={v.id}>{(v.themes || []).join(", ") || "Custom"}</td>
                  ))}
                </tr>
                <tr>
                  <td>Verified Audit Points</td>
                  {chosen.map((v) => (
                    <td key={v.id} style={{ fontSize: "0.82rem" }}>
                      {v.verifiedPoints?.join(" · ") || "Standard inspection"}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}

export default Explorer;
