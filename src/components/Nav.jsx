// ── Nav.jsx ──────────────────────────────────────────────────
// Sticky top navigation bar shared across all pages.

import { useState } from "react";

/**
 * @param {{
 *   onHome:      () => void,
 *   onReports?:  () => void,
 *   onLogout:    () => void,
 *   activeNav:   "home"|"reports"|null,
 * }} props
 */
export default function Nav({ onHome, onReports, onLogout, activeNav }) {
  return (
    <nav style={{
      display:        "flex",
      alignItems:     "center",
      justifyContent: "space-between",
      padding:        "20px 48px",
      borderBottom:   "1px solid var(--border)",
      backdropFilter: "blur(10px)",
      background:     "rgba(7,8,15,0.85)",
      position:       "sticky",
      top:            0,
      zIndex:         100,
    }}>
      {/* Logo */}
      <div
        onClick={onHome}
        style={{
          fontFamily:    "var(--font-display)",
          fontWeight:    800,
          fontSize:      "1.4rem",
          letterSpacing: "-0.02em",
          color:         "var(--text)",
          display:       "flex",
          alignItems:    "center",
          gap:           10,
          cursor:        "pointer",
        }}
      >
        <div
          className="pulse-dot"
          style={{
            width:        8,
            height:       8,
            borderRadius: "50%",
            background:   "var(--accent)",
            boxShadow:    "0 0 12px var(--accent)",
          }}
        />
        Vault<span style={{ color: "var(--accent)" }}>Scan</span>
      </div>

      {/* Actions */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ display: "flex", gap: 4 }}>
          <NavButton onClick={onHome}    active={activeNav === "home"}>Home</NavButton>
          {onReports && (
            <NavButton onClick={onReports} active={activeNav === "reports"}>Reports</NavButton>
          )}
        </div>
        <LogoutButton onClick={onLogout} />
      </div>
    </nav>
  );
}

// ── Sub-components ───────────────────────────────────────────

function NavButton({ onClick, active, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        background:    active ? "var(--surface2)" : "none",
        border:        "none",
        cursor:        "pointer",
        fontFamily:    "var(--font-body)",
        fontSize:      "0.85rem",
        fontWeight:    500,
        color:         active ? "var(--accent)" : "var(--muted)",
        padding:       "8px 16px",
        borderRadius:  8,
        transition:    "all 0.2s",
      }}
    >
      {children}
    </button>
  );
}

function LogoutButton({ onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background:   "none",
        border:       `1px solid ${hovered ? "var(--danger)" : "var(--border)"}`,
        color:        hovered ? "var(--danger)" : "var(--muted)",
        cursor:       "pointer",
        fontFamily:   "var(--font-body)",
        fontSize:     "0.8rem",
        padding:      "7px 16px",
        borderRadius: 8,
        transition:   "all 0.2s",
      }}
    >
      Sign out
    </button>
  );
}
