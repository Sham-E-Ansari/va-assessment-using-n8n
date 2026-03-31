// ── MenuCard.jsx ─────────────────────────────────────────────
// Clickable card used on the Home page menu grid.

import { useState } from "react";

/**
 * @param {{
 *   icon:       string,
 *   title:      string,
 *   desc:       string,
 *   onClick:    () => void,
 *   iconStyle?: React.CSSProperties,
 * }} props
 */
export default function MenuCard({ icon, title, desc, onClick, iconStyle = {} }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background:    "var(--surface)",
        border:        `1px solid ${hovered ? "rgba(0,229,195,0.3)" : "var(--border)"}`,
        borderRadius:  16,
        padding:       32,
        cursor:        "pointer",
        transform:     hovered ? "translateY(-2px)" : "translateY(0)",
        boxShadow:     hovered ? "0 8px 32px rgba(0,229,195,0.08)" : "none",
        transition:    "all 0.25s",
        position:      "relative",
        overflow:      "hidden",
      }}
    >
      {/* Icon */}
      <div style={{
        width:        44,
        height:       44,
        borderRadius: 12,
        display:      "flex",
        alignItems:   "center",
        justifyContent: "center",
        marginBottom: 18,
        fontSize:     "1.2rem",
        background:   "rgba(0,229,195,0.1)",
        border:       "1px solid rgba(0,229,195,0.2)",
        ...iconStyle,
      }}>
        {icon}
      </div>

      <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem", marginBottom: 8 }}>
        {title}
      </h3>
      <p style={{ fontSize: "0.83rem", color: "var(--muted)", lineHeight: 1.6 }}>
        {desc}
      </p>

      {/* Arrow */}
      <div style={{
        position:  "absolute",
        top:       28,
        right:     28,
        color:     hovered ? "var(--accent)" : "var(--muted)",
        transform: hovered ? "translate(2px,-2px)" : "none",
        transition: "all 0.2s",
      }}>
        ↗
      </div>
    </div>
  );
}
