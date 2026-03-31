// ── Pill.jsx ─────────────────────────────────────────────────
// Severity badge pill used in report rows and filter bars.

/**
 * @param {{ color: "danger"|"warn"|"medium", children: React.ReactNode }} props
 */
export function Pill({ color, children }) {
  const COLORS = {
    danger: { bg: "rgba(245,75,75,0.12)",   fg: "var(--danger)" },
    warn:   { bg: "rgba(245,166,35,0.12)",  fg: "var(--warn)"   },
    medium: { bg: "rgba(251,191,36,0.12)",  fg: "#fbbf24"       },
  };
  const { bg, fg } = COLORS[color] || COLORS.medium;

  return (
    <span style={{
      background:   bg,
      color:        fg,
      fontSize:     "0.7rem",
      fontWeight:   700,
      padding:      "3px 9px",
      borderRadius: 100,
      whiteSpace:   "nowrap",
    }}>
      {children}
    </span>
  );
}

// ── EmptyState.jsx ────────────────────────────────────────────
// Shown in the Reports list when there are no reports or no search results.

/**
 * @param {{
 *   isEmpty:  boolean,   // true = no reports at all, false = no filter results
 *   onUpload: () => void
 * }} props
 */
export function EmptyState({ isEmpty, onUpload }) {
  return (
    <div style={{
      textAlign:    "center",
      padding:      "72px 32px",
      background:   "var(--surface)",
      border:       "1px dashed var(--border)",
      borderRadius: 16,
    }}>
      <div style={{ fontSize: "3rem", marginBottom: 16, opacity: 0.5 }}>📭</div>

      <h3 style={{
        fontFamily: "var(--font-display)",
        fontWeight: 700,
        fontSize:   "1rem",
        marginBottom: 8,
        color:      "var(--muted)",
      }}>
        {isEmpty ? "No reports yet" : "No matching reports"}
      </h3>

      <p style={{ fontSize: "0.82rem", color: "var(--muted)" }}>
        {isEmpty
          ? "Upload a code archive to run your first VA scan."
          : "Try adjusting your filter or search query."}
      </p>

      {isEmpty && (
        <button
          onClick={onUpload}
          style={{
            display:       "inline-flex",
            alignItems:    "center",
            gap:           6,
            marginTop:     20,
            background:    "var(--accent)",
            color:         "#07080f",
            border:        "none",
            borderRadius:  8,
            padding:       "10px 20px",
            fontFamily:    "var(--font-display)",
            fontWeight:    700,
            fontSize:      "0.82rem",
            cursor:        "pointer",
          }}
        >
          📦 Upload Code →
        </button>
      )}
    </div>
  );
}
