// ── ReportsPage.jsx ───────────────────────────────────────────

import { useState }           from "react";
import Nav                    from "../components/Nav.jsx";
import { Pill, EmptyState }   from "../components/Pill.jsx";
import { riskClass, scoreClass, RISK_COLORS } from "../utils/formatters.js";

const FILTERS = [
  { val: "all",      label: "All" },
  { val: "critical", label: "🔴 Critical" },
  { val: "high",     label: "🟠 High" },
  { val: "medium",   label: "🟡 Medium" },
  { val: "safe",     label: "✅ Safe" },
];

/**
 * @param {{
 *   reports:       Array,
 *   onLogout:      () => void,
 *   onHome:        () => void,
 *   onViewReport:  (report:object) => void,
 *   onDownload:    (report:object) => void,
 * }} props
 */
export default function ReportsPage({ reports, onLogout, onHome, onViewReport, onDownload }) {
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = reports.filter(r => {
    const matchFilter = filter === "all" || riskClass(r) === filter;
    const matchSearch = !search || r.filename.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh", position: "relative", zIndex: 1 }}>
      <Nav onHome={onHome} onReports={null} onLogout={onLogout} activeNav="reports" />

      <div style={{ flex: 1, padding: "48px", maxWidth: 980, margin: "0 auto", width: "100%" }}>

        {/* Page header */}
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 32, gap: 20, flexWrap: "wrap" }}>
          <div>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.8rem", letterSpacing: "-0.03em" }}>
              VA Reports
            </h2>
            <p style={{ color: "var(--muted)", fontSize: "0.85rem", marginTop: 4 }}>
              All vulnerability assessment reports — most recent first
            </p>
          </div>
          <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "var(--muted)", background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 8, padding: "5px 12px", whiteSpace: "nowrap" }}>
            {reports.length} report{reports.length !== 1 ? "s" : ""}
          </div>
        </div>

        {/* Filter bar */}
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24, flexWrap: "wrap" }}>
          {FILTERS.map(f => (
            <button
              key={f.val}
              onClick={() => setFilter(f.val)}
              style={{
                background:   filter === f.val ? "rgba(0,229,195,0.1)"         : "var(--surface2)",
                border:       `1px solid ${filter === f.val ? "rgba(0,229,195,0.35)" : "var(--border)"}`,
                color:        filter === f.val ? "var(--accent)" : "var(--muted)",
                cursor:       "pointer",
                fontFamily:   "var(--font-body)",
                fontSize:     "0.78rem",
                fontWeight:   500,
                padding:      "6px 14px",
                borderRadius: 100,
                transition:   "all 0.2s",
              }}
            >
              {f.label}
            </button>
          ))}

          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="🔍  Search by filename…"
            style={{
              marginLeft:   "auto",
              background:   "var(--surface2)",
              border:       "1px solid var(--border)",
              borderRadius: 10,
              padding:      "7px 14px",
              color:        "var(--text)",
              fontFamily:   "var(--font-body)",
              fontSize:     "0.82rem",
              outline:      "none",
              width:        200,
            }}
          />
        </div>

        {/* Report rows */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {filtered.length === 0 ? (
            <EmptyState isEmpty={reports.length === 0} onUpload={onHome} />
          ) : (
            filtered.map(r => (
              <ReportRow
                key={r.id}
                report={r}
                onView={() => onViewReport(r)}
                onDownload={() => onDownload(r)}
              />
            ))
          )}
        </div>

      </div>
    </div>
  );
}

// ── ReportRow ─────────────────────────────────────────────────

function ReportRow({ report: r, onView, onDownload }) {
  const [hovered, setHovered] = useState(false);

  const rc        = riskClass(r);
  const sc        = scoreClass(r.score);
  const dt        = new Date(r.scannedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const ext       = r.filename.split(".").pop().toUpperCase();
  const base      = r.filename.replace(/\.[^.]+$/, "");
  const sev       = r.summary || {};
  const scoreDisp = r.score != null ? r.score : "—";

  const SCORE_COLORS = { critical: "var(--danger)", high: "var(--warn)", medium: "#fbbf24", safe: "var(--accent)" };

  return (
    <div
      onClick={onView}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background:    "var(--surface)",
        border:        `1px solid ${hovered ? "rgba(0,229,195,0.25)" : "var(--border)"}`,
        borderLeft:    `3px solid ${RISK_COLORS[rc]}`,
        borderRadius:  14,
        padding:       "20px 24px",
        display:       "grid",
        gridTemplateColumns: "1fr auto auto auto",
        alignItems:    "center",
        gap:           20,
        cursor:        "pointer",
        transition:    "all 0.2s",
        transform:     hovered ? "translateY(-1px)" : "none",
        boxShadow:     hovered ? "0 4px 20px rgba(0,0,0,0.3)" : "none",
      }}
    >
      {/* Filename + meta */}
      <div>
        <div style={{ fontWeight: 600, fontSize: "0.9rem", marginBottom: 4, display: "flex", alignItems: "center", gap: 8 }}>
          {base}
          <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.65rem", background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 4, padding: "1px 6px", color: "var(--muted)" }}>
            .{ext}
          </span>
        </div>
        <div style={{ fontSize: "0.75rem", color: "var(--muted)" }}>
          Scanned {dt} ·{" "}
          {r.hasErrors && !(r.findings && r.findings.length)
            ? <span style={{ color: "var(--warn)" }}>⚠️ Rate limited — re-upload to retry</span>
            : <>{sev.total || 0} issue{(sev.total || 0) !== 1 ? "s" : ""} found</>
          }
        </div>
      </div>

      {/* Severity pills */}
      <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
        {sev.critical > 0 && <Pill color="danger">{sev.critical} Critical</Pill>}
        {sev.high     > 0 && <Pill color="warn">{sev.high} High</Pill>}
        {sev.medium   > 0 && <Pill color="medium">{sev.medium} Medium</Pill>}
      </div>

      {/* Score */}
      <div>
        {r.hasErrors && !(r.findings && r.findings.length) ? (
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "1.3rem" }}>⚠️</div>
            <div style={{ fontSize: "0.65rem", color: "var(--warn)", marginTop: 2, whiteSpace: "nowrap" }}>
              Rate limited
            </div>
          </div>
        ) : (
          <>
            <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.4rem", lineHeight: 1, textAlign: "center", color: SCORE_COLORS[sc] }}>
              {scoreDisp}
            </div>
            <div style={{ fontSize: "0.65rem", textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--muted)", marginTop: 2, textAlign: "center" }}>/ 100</div>
          </>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }} onClick={e => e.stopPropagation()}>
        <button
          onClick={onView}
          style={{ background: "rgba(0,229,195,0.08)", border: "1px solid rgba(0,229,195,0.2)", color: "var(--accent)", cursor: "pointer", fontFamily: "var(--font-body)", fontSize: "0.75rem", fontWeight: 600, padding: "7px 14px", borderRadius: 8, whiteSpace: "nowrap" }}
        >
          View →
        </button>
        <DownloadButton onClick={onDownload} />
      </div>
    </div>
  );
}

function DownloadButton({ onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      title="Download report"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background:   "var(--surface2)",
        border:       `1px solid ${hovered ? "var(--accent)" : "var(--border)"}`,
        color:        hovered ? "var(--accent)" : "var(--muted)",
        cursor:       "pointer",
        fontSize:     "1rem",
        padding:      "7px 10px",
        borderRadius: 8,
        transition:   "all 0.2s",
      }}
    >
      ⬇
    </button>
  );
}
