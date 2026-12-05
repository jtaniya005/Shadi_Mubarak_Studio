import { useState } from "react";
import { HashRouter, Routes, Route, NavLink, Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { StoreProvider, useStore } from "./context/StoreContext";
import Arch from "./components/Arch";
import Icon from "./components/Icons";
import VipModal from "./components/VipModal";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Explorer from "./pages/Explorer";
import Profile from "./pages/Profile";
import Planner from "./pages/Planner";
import Insights from "./pages/Insights";
import Login from "./pages/Login";
import Admin from "./pages/Admin";

const NAV_LINKS = [
  ["/", "Home", "sparkles"],
  ["/dashboard", "Dashboard", "palace"],
  ["/vendors", "Vendors", "ring"],
  ["/planner", "Planner", "planner"],
  ["/insights", "Insights", "insights"]
];

function SiteHeader({ onOpenVip }) {
  const { s, logout } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const isDashboardActive = location.pathname === "/dashboard" || location.pathname === "/studio";

  const activeName =
    s.couple && s.couple !== "Royal Wedding Celebration"
      ? s.couple
      : s.currentUser?.name || "My Studio";
  const rawName = activeName.split("&")[0].trim();
  const displayName = rawName.length > 14 ? `${rawName.split(" ")[0]}` : rawName;
  const userInitial = (displayName[0] || "S").toUpperCase();

  return (
    <header className="site-header">
      <div className="header-inner">
        {/* Brand Logo */}
        <Link to="/" className="brand-logo">
          <div className="logo-arch-wrap">
            <Arch tone="gold" className="mini" />
          </div>
          <div className="brand-text">
            <span className="brand-name">SubhVivah</span>
            <span className="brand-sub">WEDDING STUDIO</span>
          </div>
        </Link>

        {/* Navigation links */}
        <nav className="site-nav">
          {NAV_LINKS.map(([to, label, iconName]) => {
            const isDashLink = to === "/dashboard";
            const isActive = isDashLink ? isDashboardActive : location.pathname === to;

            return (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={isActive ? "active" : ""}
              >
                <span className="nav-icon"><Icon name={iconName} size={14} /></span>
                <span className="nav-label">{label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Right Action buttons */}
        <div className="header-actions">
          <Link to="/vendors?shortlist=1" className="header-shortlist-btn" title="View Shortlisted Vendors">
            <Icon name="heart" size={14} color="#FF6B8A" />
            <span>Shortlist</span>
            <span className="shortlist-count">{s.saved.length}</span>
          </Link>

          <button className="vip-action-btn" onClick={onOpenVip}>
            <Icon name="crown" size={14} />
            <span>VIP Concierge</span>
          </button>

          {s.currentUser?.isLoggedIn ? (
            <div className="header-user-group">
              <Link
                to="/dashboard"
                className="header-user-pill"
                title={activeName || "Logged in wedding studio"}
              >
                <span className="header-user-avatar">{userInitial}</span>
                <span className="header-user-name">{displayName}</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
                className="header-signout-btn"
                title="Sign out"
              >
                Sign out
              </button>
            </div>
          ) : (
            <Link to="/login" className="header-signin-btn">
              <Icon name="sparkles" size={12} color="var(--gold-rich)" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}

function SiteFooter({ onOpenVip }) {
  const { siteContent } = useStore();
  const directLine = siteContent?.vipBanner?.phoneNumber || "+91 800-SUBH-VIVAH";
  return (
    <footer className="web-footer">
      <div className="footer-cols">
        <div className="footer-col brand-col">
          <div className="logo" style={{ marginBottom: "12px", display: "flex", alignItems: "center", gap: "10px" }}>
            <Arch tone="gold" className="mini" />
            <div>
              <span className="footer-brand-name">SubhVivah</span>
              <span className="footer-brand-sub">WEDDING STUDIO</span>
            </div>
          </div>
          <p className="footer-desc">
            India&apos;s curated wedding planning and vendor sourcing studio, uniting heritage palaces, vetted caterers, cultural ceremony timelines, and transparent budget tracking.
          </p>
          <div className="footer-rating-strip" style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
              <Icon name="star" size={14} color="var(--gold-rich)" />
              <b>4.9/5 Couple Rating</b>
            </span>
            <span>·</span>
            <span>Audited Heritage Partners</span>
          </div>
        </div>

        <div className="footer-col">
          <h4>Explore &amp; Plan</h4>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/dashboard">Wedding Dashboard</Link></li>
            <li><Link to="/vendors">Vendor Directory</Link></li>
            <li><Link to="/planner">Ceremony Planner &amp; Budget</Link></li>
            <li><Link to="/insights">Styling &amp; Budget Insights</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Curated Services</h4>
          <ul>
            <li><Link to="/vendors?cat=Venue">Heritage Palaces &amp; Venues</Link></li>
            <li><Link to="/vendors?cat=Catering">Master Caterers &amp; Menus</Link></li>
            <li><Link to="/vendors?cat=Decor">Bespoke Mandaps &amp; Decor</Link></li>
            <li><Link to="/vendors?cat=Photography">Cinema &amp; Photography</Link></li>
            <li>
              <button
                type="button"
                onClick={onOpenVip}
                className="footer-vip-link"
              >
                VIP Vivah Concierge
              </button>
            </li>
            <li><span className="footer-contact">Direct Line: {directLine}</span></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div>&copy; 2026–2027 SubhVivah Wedding Studio. All rights reserved.</div>
        <div className="footer-meta">
          Transparent Pricing · Audited Credentials · Auspicious Vedic Muhurats
        </div>
      </div>
    </footer>
  );
}

function ShellInner() {
  const { s } = useStore();
  const location = useLocation();
  const [showVipModal, setShowVipModal] = useState(false);

  // Hidden standalone Admin Console route (/admin or /#/admin) — invisible to regular users
  const isAdminRoute =
    location.pathname === "/admin" ||
    window.location.pathname === "/admin" ||
    window.location.pathname === "/admin/";

  if (isAdminRoute) {
    return <Admin />;
  }

  const isLoggedIn = s.currentUser?.isLoggedIn;

  // Gatekeeper: Must be logged in to view the website. After login, loads Home!
  if (!isLoggedIn || location.pathname === "/login") {
    return (
      <main style={{ minHeight: "100vh", width: "100%" }}>
        <Login />
      </main>
    );
  }

  return (
    <div className="website-shell">
      <SiteHeader onOpenVip={() => setShowVipModal(true)} />

      <main className="website-main">
        <Routes>
          <Route path="/" element={<Home onOpenVip={() => setShowVipModal(true)} />} />
          <Route path="/home" element={<Home onOpenVip={() => setShowVipModal(true)} />} />
          <Route path="/dashboard" element={<Dashboard onOpenVip={() => setShowVipModal(true)} />} />
          <Route path="/studio" element={<Dashboard onOpenVip={() => setShowVipModal(true)} />} />
          <Route path="/vendors" element={<Explorer />} />
          <Route path="/vendors/:id" element={<Profile />} />
          <Route path="/planner" element={<Planner />} />
          <Route path="/insights" element={<Insights />} />
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <SiteFooter onOpenVip={() => setShowVipModal(true)} />

      {/* Luxury Royal VIP Concierge Modal */}
      <VipModal isOpen={showVipModal} onClose={() => setShowVipModal(false)} />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <ShellInner />
      </HashRouter>
    </StoreProvider>
  );
}
