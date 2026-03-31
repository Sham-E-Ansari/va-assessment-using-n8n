// ── formatters.js ───────────────────────────────────────────
// Pure formatting and classification helpers — no UI, no side effects.

/**
 * Human-readable file size string.
 * @param {number} bytes
 * @returns {string}
 */
export function formatSize(bytes) {
  if (bytes < 1024)    return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1048576).toFixed(1) + " MB";
}

/**
 * Returns the overall risk class for a report based on its summary counts.
 * @param {{ summary?: { critical:number, high:number, medium:number } }} report
 * @returns {"critical"|"high"|"medium"|"safe"}
 */
export function riskClass(report) {
  const s = report.summary || {};
  if (s.critical > 0) return "critical";
  if (s.high     > 0) return "high";
  if (s.medium   > 0) return "medium";
  return "safe";
}

/**
 * Returns a CSS-variable colour key based on a numeric score.
 * @param {number|null|undefined} score
 * @returns {"critical"|"high"|"medium"|"safe"}
 */
export function scoreClass(score) {
  if (score === null || score === undefined) return "medium";
  if (score < 40) return "critical";
  if (score < 60) return "high";
  if (score < 75) return "medium";
  return "safe";
}

/**
 * Colour map: risk/score class → CSS variable string.
 */
export const RISK_COLORS = {
  critical: "var(--danger)",
  high:     "var(--warn)",
  medium:   "#fbbf24",
  low:      "var(--muted)",
  safe:     "var(--accent)",
};

/**
 * Severity label map for display.
 */
export const SEV_LABELS = {
  critical: "🔴 Critical",
  high:     "🟠 High",
  medium:   "🟡 Medium",
  low:      "⚪ Low",
};

/**
 * Severity background / foreground colour pairs for badges.
 */
export const SEV_BADGE_COLORS = {
  critical: { bg: "rgba(245,75,75,0.12)",    fg: "var(--danger)" },
  high:     { bg: "rgba(245,166,35,0.12)",   fg: "var(--warn)"   },
  medium:   { bg: "rgba(251,191,36,0.12)",   fg: "#fbbf24"       },
  low:      { bg: "rgba(107,114,128,0.12)",  fg: "var(--muted)"  },
};
