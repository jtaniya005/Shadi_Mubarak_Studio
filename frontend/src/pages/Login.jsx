import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useStore, API_BASE } from "../context/StoreContext";
import Arch from "../components/Arch";
import Icon from "../components/Icons";
import { THEMES } from "../data/mockData";

export default function Login() {
  const { s, loginWithSession } = useStore();
  const navigate = useNavigate();

  // Mode: "signin" | "register"
  const [mode, setMode] = useState("signin");

  // Role: "couple" | "vendor"
  const [role, setRole] = useState("couple");

  // Form Fields
  const [email, setEmail] = useState("");
  const [emailError, setEmailError] = useState(false);
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState(false);
  const [confirmPasswordError, setConfirmPasswordError] = useState(false);
  const [nameError, setNameError] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  // Registration Fields (always clean defaults — never inherit a previous user's state)
  const [coupleName, setCoupleName] = useState("");
  const [weddingDate, setWeddingDate] = useState("2027-02-14");
  const [city, setCity] = useState("Jaipur");
  const [budget, setBudget] = useState(1500000);
  const [theme, setTheme] = useState("Floral Pastel");

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setPassword("");
    setConfirmPassword("");
    setShowPassword(false);
    setShowConfirmPassword(false);
    setErrorMsg("");
    setInfoMsg("");
    setEmailError(false);
    setPasswordError(false);
    setConfirmPasswordError(false);
    setNameError(false);
  };

  const roleMeta = {
    couple: {
      title: "Couple & Family Portal",
      desc: "Manage wedding budget, ceremony milestones, RSVP guest lists, and vendor styling.",
      icon: "ring",
      placeholderEmail: "couple@subhvivah.com"
    },
    vendor: {
      title: "Vendor Partner Portal",
      desc: "Manage service catalog, booking inquiries, rate contracts, and verified badges.",
      icon: "sparkles",
      placeholderEmail: "partner@rangmahalpalace.com"
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");
    setEmailError(false);
    setPasswordError(false);
    setConfirmPasswordError(false);
    setNameError(false);

    const trimmedEmail = email.trim().toLowerCase();
    const trimmedName = coupleName.trim();

    // Strict Email Validation Regex (bina valid email ke andar nahi ja sakta)
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (mode === "register" && !trimmedName) {
      setNameError(true);
      setErrorMsg(
        role === "couple"
          ? "Please enter the couple or celebration name."
          : "Please enter your vendor or studio business name."
      );
      return;
    }

    if (!trimmedEmail) {
      setEmailError(true);
      setErrorMsg("Email address is required.");
      return;
    }

    if (!emailRegex.test(trimmedEmail)) {
      setEmailError(true);
      setErrorMsg("Please enter a valid email address (e.g. user@domain.com).");
      return;
    }

    if (!password || !password.trim()) {
      setPasswordError(true);
      setErrorMsg("Password is required (cannot be empty or spaces only).");
      return;
    }

    if (password.trim().length < 6) {
      setPasswordError(true);
      setErrorMsg("Password must be at least 6 non-space characters.");
      return;
    }

    if (mode === "register") {
      if (!confirmPassword) {
        setConfirmPasswordError(true);
        setErrorMsg("Please confirm your password.");
        return;
      }
      if (password !== confirmPassword) {
        setConfirmPasswordError(true);
        setErrorMsg("Passwords do not match. Please re-enter the same password.");
        return;
      }
      const parsedBudget = Number(budget);
      if (role === "couple" && (!Number.isFinite(parsedBudget) || parsedBudget < 0)) {
        setErrorMsg("Please enter a valid non-negative budget amount.");
        return;
      }
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const endpoint = mode === "register" ? `${API_BASE}/api/auth/register` : `${API_BASE}/api/auth/login`;
      const body =
        mode === "register"
          ? {
              name: trimmedName,
              email: trimmedEmail,
              password,
              role,
              rememberMe,
              weddingDetails: {
                coupleName: trimmedName,
                date: weddingDate,
                city,
                budget: Math.max(0, Number(budget) || 1500000),
                theme
              }
            }
          : {
              email: trimmedEmail,
              password,
              rememberMe
            };

      const resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body)
      });

      const data = await resp.json();
      if (!resp.ok || !data.user || !data.token) {
        setErrorMsg(data.error || "Authentication failed. Please verify your email and password.");
        setLoading(false);
        return;
      }

      // Persist authenticated session + user's wedding plan
      loginWithSession(data.token, data.user, data.plan, rememberMe);
      navigate("/");
    } catch (err) {
      setErrorMsg(`Unable to connect to SubhVivah database server (${API_BASE}). Please make sure the backend is running.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100%",
        display: "flex",
        background: "#FAF7F5",
        fontFamily: "'Hanken Grotesk', system-ui, -apple-system, sans-serif"
      }}
    >
      <div
        style={{
          width: "100%",
          minHeight: "100vh",
          display: "grid",
          gridTemplateColumns: "1.1fr 1fr",
          background: "#FFFFFF"
        }}
        className="login-container-grid"
      >
        {/* LEFT PANE - LUXURY EDITORIAL SHOWCASE */}
        <div
          style={{
            background: "linear-gradient(160deg, #1A0419 0%, #2E0A2A 45%, #4C1544 100%)",
            color: "#FFFFFF",
            padding: "56px 48px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            position: "relative",
            overflow: "hidden"
          }}
        >
          {/* Subtle Ambient Radial Lighting */}
          <div
            style={{
              position: "absolute",
              top: "-100px",
              right: "-80px",
              width: "350px",
              height: "350px",
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(232, 171, 48, 0.22) 0%, transparent 65%)",
              pointerEvents: "none"
            }}
          />
          <div
            style={{
              position: "absolute",
              bottom: "-60px",
              left: "-60px",
              width: "280px",
              height: "280px",
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(217, 59, 93, 0.15) 0%, transparent 70%)",
              pointerEvents: "none"
            }}
          />

          {/* Top Brand Identity */}
          <div style={{ position: "relative", zIndex: 1 }}>
            <Link to="/" style={{ display: "inline-flex", alignItems: "center", gap: "12px", textDecoration: "none" }}>
              <Arch tone="gold" className="mini" />
              <div>
                <span style={{ fontSize: "1.3rem", fontWeight: 800, color: "#FFFFFF", letterSpacing: "1.5px", display: "block" }}>
                  SubhVivah
                </span>
                <span style={{ fontSize: "0.68rem", letterSpacing: "2.5px", textTransform: "uppercase", color: "var(--gold-rich)" }}>
                  WEDDING STUDIO
                </span>
              </div>
            </Link>

            <div style={{ marginTop: "54px", maxWidth: "480px" }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "7px",
                  background: "rgba(232, 171, 48, 0.12)",
                  color: "var(--gold-soft)",
                  padding: "5px 14px",
                  borderRadius: "24px",
                  fontSize: "0.76rem",
                  fontWeight: 700,
                  letterSpacing: "1px",
                  textTransform: "uppercase",
                  marginBottom: "20px",
                  border: "1px solid rgba(232, 171, 48, 0.28)"
                }}
              >
                <Icon name="sparkles" size={13} color="var(--gold-rich)" />
                <span>Luxury Wedding Orchestration</span>
              </div>

              <h1
                style={{
                  fontFamily: "Fraunces, Georgia, serif",
                  fontSize: "2.5rem",
                  lineHeight: "1.2",
                  fontWeight: 600,
                  margin: "0 0 18px",
                  color: "#FFFFFF",
                  letterSpacing: "-0.5px"
                }}
              >
                Every sacred vow, orchestrated in timeless grandeur.
              </h1>

              <p
                style={{
                  fontSize: "0.96rem",
                  lineHeight: "1.7",
                  color: "rgba(255, 255, 255, 0.8)",
                  margin: "0 0 36px"
                }}
              >
                India's premier wedding planning studio uniting heritage palaces, master caterers, Vedic muhurat alignment, and stress-free budget safeguards.
              </p>

              {/* Verified Editorial Review Card */}
              <div
                style={{
                  background: "rgba(255, 255, 255, 0.06)",
                  backdropFilter: "blur(12px)",
                  WebkitBackdropFilter: "blur(12px)",
                  border: "1px solid rgba(232, 171, 48, 0.2)",
                  borderRadius: "14px",
                  padding: "20px 22px"
                }}
              >
                <div style={{ display: "flex", gap: "4px", marginBottom: "10px" }}>
                  {[...Array(5)].map((_, i) => (
                    <Icon key={i} name="star" size={13} color="var(--gold-rich)" />
                  ))}
                </div>
                <blockquote
                  style={{
                    margin: "0 0 10px",
                    padding: 0,
                    fontSize: "0.88rem",
                    lineHeight: "1.6",
                    fontStyle: "italic",
                    color: "rgba(255, 255, 255, 0.95)"
                  }}
                >
                  &ldquo;From our royal palace sangeet to the twilight saat phere, SubhVivah brought total transparency to our vendor contracts and ceremony timeline.&rdquo;
                </blockquote>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <div
                    style={{
                      width: "28px",
                      height: "28px",
                      borderRadius: "50%",
                      background: "rgba(232, 171, 48, 0.2)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "0.75rem",
                      fontWeight: 800,
                      color: "var(--gold-rich)"
                    }}
                  >
                    RS
                  </div>
                  <div>
                    <b style={{ color: "#FFFFFF", fontSize: "0.8rem", display: "block" }}>Radhika &amp; Siddharth Singhania</b>
                    <small style={{ color: "var(--gold-rich)", fontSize: "0.72rem" }}>Palace Wedding, Udaipur</small>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Left Footer Security Strip */}
          <div
            style={{
              paddingTop: "28px",
              borderTop: "1px solid rgba(255, 255, 255, 0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: "0.76rem",
              color: "rgba(255, 255, 255, 0.65)",
              position: "relative",
              zIndex: 1
            }}
          >
            <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
              <Icon name="shield" size={13} color="var(--gold-rich)" />
              256-Bit SSL Encrypted
            </span>
            <span>Audited Vendor Network</span>
            <span>Vedic Muhurat Engine</span>
          </div>
        </div>

        {/* RIGHT PANE - AUTHENTICATION & ONBOARDING WORKSPACE */}
        <div
          style={{
            padding: "48px 48px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            maxWidth: "540px",
            margin: "0 auto",
            width: "100%"
          }}
        >
          {/* Top Bar: Segmented Mode Switch */}
          <div
            style={{
              display: "flex",
              justifyContent: s.currentUser?.isLoggedIn ? "space-between" : "flex-end",
              alignItems: "center",
              marginBottom: "28px"
            }}
          >
            {s.currentUser?.isLoggedIn && (
              <Link
                to="/"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  color: "var(--mut)",
                  textDecoration: "none",
                  fontSize: "0.82rem",
                  fontWeight: 600,
                  transition: "color 0.2s ease"
                }}
                onMouseOver={(e) => (e.currentTarget.style.color = "var(--plum-deep)")}
                onMouseOut={(e) => (e.currentTarget.style.color = "var(--mut)")}
              >
                <Icon name="arrowLeft" size={13} />
                <span>Back to studio</span>
              </Link>
            )}

            {/* Segmented Pill Switch */}
            <div
              style={{
                display: "inline-flex",
                background: "#F0EAE3",
                padding: "3px",
                borderRadius: "24px"
              }}
            >
              <button
                type="button"
                onClick={() => switchMode("signin")}
                style={{
                  background: mode === "signin" ? "#FFFFFF" : "transparent",
                  border: "none",
                  padding: "5px 14px",
                  borderRadius: "20px",
                  fontSize: "0.78rem",
                  fontWeight: mode === "signin" ? 700 : 600,
                  color: mode === "signin" ? "var(--plum-deep)" : "var(--mut)",
                  cursor: "pointer",
                  boxShadow: mode === "signin" ? "0 2px 6px rgba(0,0,0,0.06)" : "none",
                  transition: "all 0.2s ease"
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode("register")}
                style={{
                  background: mode === "register" ? "#FFFFFF" : "transparent",
                  border: "none",
                  padding: "5px 14px",
                  borderRadius: "20px",
                  fontSize: "0.78rem",
                  fontWeight: mode === "register" ? 700 : 600,
                  color: mode === "register" ? "var(--plum-deep)" : "var(--mut)",
                  cursor: "pointer",
                  boxShadow: mode === "register" ? "0 2px 6px rgba(0,0,0,0.06)" : "none",
                  transition: "all 0.2s ease"
                }}
              >
                Create Account
              </button>
            </div>
          </div>

          {/* Form Header */}
          <div style={{ marginBottom: "22px" }}>
            <h2
              style={{
                fontFamily: "Fraunces, Georgia, serif",
                fontSize: "1.9rem",
                fontWeight: 600,
                color: "var(--plum-deep)",
                margin: "0 0 6px",
                letterSpacing: "-0.3px"
              }}
            >
              {mode === "register" ? "Create your wedding studio" : "Access your workspace"}
            </h2>
            <p className="muted" style={{ fontSize: "0.9rem", margin: 0 }}>
              {mode === "register"
                ? "Set up your wedding profile & preferences for personalized planning."
                : "Sign in with your registered email and password."}
            </p>
          </div>

          {/* ROLE SELECTOR (Only for Registration — Sign In detects role automatically) */}
          {mode === "register" && (
            <>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  background: "#F5ECE1",
                  padding: "4px",
                  borderRadius: "10px",
                  marginBottom: "16px"
                }}
              >
                {[
                  { id: "couple", label: "Couple", icon: "ring" },
                  { id: "vendor", label: "Vendor", icon: "sparkles" }
                ].map((t) => {
                  const active = role === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => {
                        setRole(t.id);
                        setErrorMsg("");
                        setNameError(false);
                      }}
                      style={{
                        background: active ? "#FFFFFF" : "transparent",
                        border: "none",
                        padding: "8px 4px",
                        borderRadius: "8px",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "6px",
                        fontSize: "0.82rem",
                        fontWeight: active ? 700 : 600,
                        color: active ? "var(--plum-deep)" : "var(--mut)",
                        boxShadow: active ? "0 2px 6px rgba(42, 8, 38, 0.08)" : "none",
                        transition: "all 0.2s ease"
                      }}
                    >
                      <Icon name={t.icon} size={14} color={active ? "var(--gold-rich)" : "var(--mut)"} />
                      <span>{t.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Portal Subtitle Banner */}
              <div
                style={{
                  background: "rgba(76, 21, 68, 0.04)",
                  border: "1px solid rgba(76, 21, 68, 0.08)",
                  borderRadius: "8px",
                  padding: "9px 12px",
                  marginBottom: "20px",
                  display: "flex",
                  alignItems: "center",
                  gap: "10px"
                }}
              >
                <div
                  style={{
                    width: "24px",
                    height: "24px",
                    borderRadius: "6px",
                    background: "var(--plum)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0
                  }}
                >
                  <Icon name={roleMeta[role].icon} size={12} color="var(--gold-rich)" />
                </div>
                <span style={{ fontSize: "0.78rem", color: "var(--plum-deep)", lineHeight: 1.3 }}>
                  <b>{roleMeta[role].title}:</b> {roleMeta[role].desc}
                </span>
              </div>
            </>
          )}

          {/* Info / Error Messages */}
          {infoMsg && (
            <div
              style={{
                background: "rgba(20, 107, 90, 0.08)",
                border: "1px solid rgba(20, 107, 90, 0.22)",
                color: "var(--teal)",
                padding: "8px 12px",
                borderRadius: "8px",
                fontSize: "0.82rem",
                fontWeight: 600,
                marginBottom: "16px",
                display: "flex",
                alignItems: "center",
                gap: "8px"
              }}
            >
              <Icon name="checkCircle" size={14} color="var(--teal)" />
              <span>{infoMsg}</span>
            </div>
          )}
          {errorMsg && (
            <div
              style={{
                background: "rgba(217, 59, 93, 0.08)",
                border: "1px solid rgba(217, 59, 93, 0.2)",
                color: "var(--rose)",
                padding: "8px 12px",
                borderRadius: "8px",
                fontSize: "0.82rem",
                fontWeight: 600,
                marginBottom: "16px",
                display: "flex",
                alignItems: "center",
                gap: "8px"
              }}
            >
              <Icon name="alertTriangle" size={14} color="var(--rose)" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* MAIN FORM */}
          <form onSubmit={handleSubmit} noValidate style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {/* If Registering as Vendor: Show Business / Brand Name Field */}
            {mode === "register" && role === "vendor" && (
              <div>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--plum-deep)", marginBottom: "5px" }}>
                  Vendor / Studio Business Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Royal Palace Events"
                  value={coupleName}
                  onChange={(e) => {
                    setCoupleName(e.target.value);
                    if (nameError) setNameError(false);
                  }}
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    borderRadius: "8px",
                    border: nameError ? "2px solid #D93B5D" : "1.5px solid #E5E0DA",
                    fontSize: "0.88rem",
                    background: nameError ? "rgba(217, 59, 93, 0.03)" : "#FFFFFF",
                    outline: "none",
                    transition: "border 0.2s"
                  }}
                  onFocus={(e) => (e.target.style.borderColor = nameError ? "#D93B5D" : "var(--plum)")}
                  onBlur={(e) => (e.target.style.borderColor = nameError ? "#D93B5D" : "#E5E0DA")}
                />
              </div>
            )}

            {/* If Registering as Couple: Show Profile Setup Fields */}
            {mode === "register" && role === "couple" && (
              <>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--plum-deep)", marginBottom: "5px" }}>
                    Couple Names (Bride &amp; Groom)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Pooja & Rahul"
                    value={coupleName}
                    onChange={(e) => {
                      setCoupleName(e.target.value);
                      if (nameError) setNameError(false);
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      border: nameError ? "2px solid #D93B5D" : "1.5px solid #E5E0DA",
                      fontSize: "0.88rem",
                      background: nameError ? "rgba(217, 59, 93, 0.03)" : "#FFFFFF",
                      outline: "none",
                      transition: "border 0.2s"
                    }}
                    onFocus={(e) => (e.target.style.borderColor = nameError ? "#D93B5D" : "var(--plum)")}
                    onBlur={(e) => (e.target.style.borderColor = nameError ? "#D93B5D" : "#E5E0DA")}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--plum-deep)", marginBottom: "5px" }}>
                      Wedding Date
                    </label>
                    <input
                      type="date"
                      value={weddingDate}
                      onChange={(e) => setWeddingDate(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "9px 10px",
                        borderRadius: "8px",
                        border: "1.5px solid #E5E0DA",
                        fontSize: "0.85rem",
                        background: "#FFFFFF"
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--plum-deep)", marginBottom: "5px" }}>
                      Destination City
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "9px 10px",
                        borderRadius: "8px",
                        border: "1.5px solid #E5E0DA",
                        fontSize: "0.85rem",
                        background: "#FFFFFF"
                      }}
                    >
                      <option value="Jaipur">Jaipur (Royal Heritage)</option>
                      <option value="Udaipur">Udaipur (Lakeside Venues)</option>
                      <option value="Delhi">Delhi (Luxury Banquets)</option>
                      <option value="Goa">Goa (Beach Celebration)</option>
                      <option value="Mumbai">Mumbai (Grand Luxury)</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--plum-deep)", marginBottom: "5px" }}>
                      Budget Allocation (₹)
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="50000"
                      value={budget}
                      onChange={(e) => setBudget(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "9px 10px",
                        borderRadius: "8px",
                        border: "1.5px solid #E5E0DA",
                        fontSize: "0.85rem",
                        background: "#FFFFFF"
                      }}
                    />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--plum-deep)", marginBottom: "5px" }}>
                      Preferred Theme
                    </label>
                    <select
                      value={theme}
                      onChange={(e) => setTheme(e.target.value)}
                      style={{
                        width: "100%",
                        padding: "9px 10px",
                        borderRadius: "8px",
                        border: "1.5px solid #E5E0DA",
                        fontSize: "0.85rem",
                        background: "#FFFFFF"
                      }}
                    >
                      {THEMES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </>
            )}

            {/* Email Field */}
            <div>
              <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--plum-deep)", marginBottom: "5px" }}>
                Email address
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                placeholder={roleMeta[role].placeholderEmail}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError(false);
                }}
                style={{
                  width: "100%",
                  padding: "10px 14px",
                  borderRadius: "8px",
                  border: emailError ? "2px solid #D93B5D" : "1.5px solid #E5E0DA",
                  fontSize: "0.9rem",
                  background: emailError ? "rgba(217, 59, 93, 0.03)" : "#FFFFFF",
                  outline: "none",
                  transition: "border 0.2s"
                }}
                onFocus={(e) => { e.target.style.borderColor = emailError ? "#D93B5D" : "var(--plum)"; }}
                onBlur={(e) => { e.target.style.borderColor = emailError ? "#D93B5D" : "#E5E0DA"; }}
              />
            </div>

            {/* Password Field */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "5px" }}>
                <label style={{ fontSize: "0.8rem", fontWeight: 700, color: "var(--plum-deep)" }}>
                  Password {mode === "register" && <span style={{ fontWeight: 500, color: "var(--mut)" }}>(min 6 chars)</span>}
                </label>
                {mode === "signin" && (
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg("");
                      setInfoMsg(
                        "Self-service email password reset is not configured yet. Please contact the SubhVivah studio administrator for help or create a new account."
                      );
                    }}
                    style={{ background: "none", border: 0, padding: 0, color: "var(--plum)", fontSize: "0.76rem", cursor: "pointer", fontWeight: 600 }}
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div style={{ position: "relative" }}>
                <input
                  key={`pw-${mode}`}
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete={mode === "register" ? "new-password" : "current-password"}
                  placeholder={mode === "register" ? "Create a strong password (min 6 chars)" : "••••••••••••"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (passwordError) setPasswordError(false);
                  }}
                  style={{
                    width: "100%",
                    padding: "10px 40px 10px 14px",
                    borderRadius: "8px",
                    border: passwordError ? "2px solid #D93B5D" : "1.5px solid #E5E0DA",
                    fontSize: "0.9rem",
                    background: passwordError ? "rgba(217, 59, 93, 0.03)" : "#FFFFFF",
                    outline: "none",
                    transition: "border 0.2s"
                  }}
                  onFocus={(e) => (e.target.style.borderColor = passwordError ? "#D93B5D" : "var(--plum)")}
                  onBlur={(e) => (e.target.style.borderColor = passwordError ? "#D93B5D" : "#E5E0DA")}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{
                    position: "absolute",
                    right: "12px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "var(--mut)",
                    padding: "2px"
                  }}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  <Icon name={showPassword ? "eyeOff" : "eye"} size={15} color="var(--mut)" />
                </button>
              </div>
            </div>

            {/* Confirm Password Field (Registration Only) */}
            {mode === "register" && (
              <div>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, color: "var(--plum-deep)", marginBottom: "5px" }}>
                  Confirm Password
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => {
                      setConfirmPassword(e.target.value);
                      if (confirmPasswordError) setConfirmPasswordError(false);
                    }}
                    style={{
                      width: "100%",
                      padding: "10px 40px 10px 14px",
                      borderRadius: "8px",
                      border: confirmPasswordError ? "2px solid #D93B5D" : "1.5px solid #E5E0DA",
                      fontSize: "0.9rem",
                      background: confirmPasswordError ? "rgba(217, 59, 93, 0.03)" : "#FFFFFF",
                      outline: "none",
                      transition: "border 0.2s"
                    }}
                    onFocus={(e) => (e.target.style.borderColor = confirmPasswordError ? "#D93B5D" : "var(--plum)")}
                    onBlur={(e) => (e.target.style.borderColor = confirmPasswordError ? "#D93B5D" : "#E5E0DA")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{
                      position: "absolute",
                      right: "12px",
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                      color: "var(--mut)",
                      padding: "2px"
                    }}
                    title={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                  >
                    <Icon name={showConfirmPassword ? "eyeOff" : "eye"} size={15} color="var(--mut)" />
                  </button>
                </div>
              </div>
            )}

            {/* Remember Me Checkbox */}
            {mode === "signin" && (
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "2px" }}>
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  style={{ accentColor: "var(--plum)", width: "15px", height: "15px" }}
                />
                <label htmlFor="remember" style={{ fontSize: "0.8rem", color: "var(--mut)", cursor: "pointer" }}>
                  Remember this device for 30 days
                </label>
              </div>
            )}

            {/* Primary Submit Button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "12px",
                background: "linear-gradient(135deg, var(--plum) 0%, var(--plum-deep) 100%)",
                color: "#FFFFFF",
                border: "none",
                borderRadius: "8px",
                fontSize: "0.94rem",
                fontWeight: 700,
                cursor: "pointer",
                marginTop: "6px",
                boxShadow: "0 4px 14px rgba(42, 8, 38, 0.18)",
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "8px",
                transition: "transform 0.15s ease, box-shadow 0.15s ease"
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = "translateY(-1px)";
                e.currentTarget.style.boxShadow = "0 6px 18px rgba(42, 8, 38, 0.25)";
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = "none";
                e.currentTarget.style.boxShadow = "0 4px 14px rgba(42, 8, 38, 0.18)";
              }}
            >
              <span>
                {loading
                  ? "Authenticating..."
                  : mode === "register"
                  ? "Create Wedding Profile & Continue →"
                  : "Sign In to Studio →"}
              </span>
            </button>
          </form>

          {/* Legal / Terms of Service footer */}
          <p
            style={{
              fontSize: "0.74rem",
              color: "var(--mut)",
              textAlign: "center",
              margin: "24px 0 0",
              lineHeight: "1.4"
            }}
          >
            By continuing, you agree to SubhVivah's{" "}
            <span style={{ color: "var(--plum)", fontWeight: 600 }}>Terms of Service</span>{" "}
            and{" "}
            <span style={{ color: "var(--plum)", fontWeight: 600 }}>Privacy Policy</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
