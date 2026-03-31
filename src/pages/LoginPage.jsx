// ── LoginPage.jsx ─────────────────────────────────────────────

import { useState } from "react";

/**
 * @param {{ onLogin: () => void }} props
 */
export default function LoginPage({ onLogin }) {
  const [email, setEmail] = useState("");
  const [pass,  setPass]  = useState("");
  const [error, setError] = useState("");

  function handleLogin() {
    if (!email || !pass) {
      setError("Please enter both email and password.");
      return;
    }
    setError("");
    onLogin();
  }

  return (
    <div style={{
      display:        "flex",
      alignItems:     "center",
      justifyContent: "center",
      minHeight:      "100vh",
      position:       "relative",
      zIndex:         1,
      background:     "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(0,229,195,0.08) 0%, transparent 70%)",
    }}>
      <div style={{
        width:        420,
        background:   "var(--surface)",
        border:       "1px solid var(--border)",
        borderRadius: 20,
        padding:      "48px 40px",
        position:     "relative",
        overflow:     "hidden",
      }}>
        {/* Top accent line */}
        <div style={{
          position:   "absolute",
          top:        0,
          left:       "50%",
          transform:  "translateX(-50%)",
          width:      200,
          height:     1,
          background: "linear-gradient(90deg, transparent, var(--accent), transparent)",
        }} />

        {/* Logo + tagline */}
        <div style={{ textAlign: "center", marginBottom: 36 }}>
          <div style={{
            fontFamily:    "var(--font-display)",
            fontWeight:    800,
            fontSize:      "1.8rem",
            letterSpacing: "-0.03em",
            marginBottom:  8,
          }}>
            Vault<span style={{ color: "var(--accent)" }}>Scan</span>
          </div>
          <p style={{ color: "var(--muted)", fontSize: "0.9rem" }}>
            Code Vulnerability Assessment Platform
          </p>
        </div>

        {/* Error */}
        {error && (
          <div style={{
            background:    "rgba(245,75,75,0.1)",
            border:        "1px solid rgba(245,75,75,0.3)",
            borderRadius:  8,
            padding:       "10px 14px",
            fontSize:      "0.82rem",
            color:         "var(--danger)",
            marginBottom:  16,
          }}>
            {error}
          </div>
        )}

        {/* Fields */}
        <Field label="Email Address">
          <input
            type="email"
            value={email}
            placeholder="you@company.com"
            onChange={e => setEmail(e.target.value)}
            style={INPUT_STYLE}
          />
        </Field>

        <Field label="Password">
          <input
            type="password"
            value={pass}
            placeholder="••••••••"
            onChange={e => setPass(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleLogin()}
            style={INPUT_STYLE}
          />
        </Field>

        {/* Submit */}
        <LoginButton onClick={handleLogin} />

        <p style={{ textAlign: "center", marginTop: 20, fontSize: "0.78rem", color: "var(--muted)" }}>
          Demo — enter any email &amp; password
        </p>
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 20 }}>
      <label style={{
        display:       "block",
        fontSize:      "0.78rem",
        fontWeight:    500,
        color:         "var(--muted)",
        marginBottom:  8,
        letterSpacing: "0.05em",
        textTransform: "uppercase",
      }}>
        {label}
      </label>
      {children}
    </div>
  );
}

function LoginButton({ onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        width:         "100%",
        padding:       13,
        background:    hovered ? "#00ffda" : "var(--accent)",
        color:         "#07080f",
        border:        "none",
        borderRadius:  10,
        cursor:        "pointer",
        fontFamily:    "var(--font-display)",
        fontWeight:    700,
        fontSize:      "0.95rem",
        letterSpacing: "0.02em",
        marginTop:     8,
        boxShadow:     hovered ? "0 0 30px rgba(0,229,195,0.3)" : "none",
        transition:    "all 0.2s",
      }}
    >
      Sign In →
    </button>
  );
}

// ── Constants ─────────────────────────────────────────────────

const INPUT_STYLE = {
  width:        "100%",
  background:   "var(--surface2)",
  border:       "1px solid var(--border)",
  borderRadius: 10,
  padding:      "12px 16px",
  color:        "var(--text)",
  fontFamily:   "var(--font-body)",
  fontSize:     "0.9rem",
  outline:      "none",
};
