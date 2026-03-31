// ── ReportDetailPage.jsx ─────────────────────────────────────

import { useState } from "react";
import Nav from "../components/Nav.jsx";
import { scoreClass, RISK_COLORS, SEV_LABELS, SEV_BADGE_COLORS } from "../utils/formatters.js";
import { groupFindingsByFile, formatLineRef, worstSeverity } from "../utils/reportHelpers.js";

/**
 * @param {{
 *   report:     object,
 *   onBack:     () => void,
 *   onLogout:   () => void,
 *   onDownload: () => void,
 * }} props
 */
export default function ReportDetailPage({ report: data, onBack, onLogout, onDownload }) {
  const [showRaw, setShowRaw] = useState(false);

  const sev       = data.summary || { critical: 0, high: 0, medium: 0, low: 0, total: 0 };
  const dt        = new Date(data.scannedAt || Date.now()).toLocaleString();
  const scoreDisp = data.score != null ? data.score : "—";
  const sc        = scoreClass(data.score);
  const grouped   = data.findings && data.findings.length ? groupFindingsByFile(data.findings) : {};
  const fileCount = Object.keys(grouped).length;

  const SCORE_COLORS = {
    critical: "var(--danger)",
    high:     "var(--warn)",
    medium:   "#fbbf24",
    safe:     "var(--accent)",
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh", position: "relative", zIndex: 1 }}>
      <Nav onHome={onBack} onLogout={onLogout} activeNav={null} />

      <div style={{ flex: 1, padding: "40px 48px", maxWidth: 1000, margin: "0 auto", width: "100%" }}>

        {/* ── Report Header ───────────────────────────────── */}
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 36, gap: 20, flexWrap: "wrap" }}>
          <div>
            <h2 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "1.8rem", letterSpacing: "-0.03em", marginBottom: 6 }}>
              VA Report
            </h2>
            <p style={{ color: "var(--muted)", fontSize: "0.85rem" }}>Scanned on {dt}</p>
            <div style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 8, padding: "5px 12px", fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "var(--accent)", marginTop: 10 }}>
              📦 {data.filename || "archive"}
            </div>
          </div>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <BackButton onClick={onBack} />
            <DownloadButton onClick={onDownload} />
          </div>
        </div>

        {/* ── Score Grid ──────────────────────────────────── */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 28 }}>
          <ScoreCard
            label="Security Score"
            value={<>{scoreDisp}<span style={{ fontSize: "1rem", color: "var(--muted)" }}>/100</span></>}
            color={SCORE_COLORS[sc]}
            sub={data.score < 40 ? "Needs immediate attention" : data.score < 75 ? "Moderate risk" : "Good security posture"}
          />
          <ScoreCard label="Critical"       value={sev.critical} color="var(--danger)" sub="vulnerabilities" />
          <ScoreCard
            label="High / Medium"
            value={<>{sev.high}<span style={{ fontSize: "1rem", color: "var(--muted)" }}> / {sev.medium}</span></>}
            color="var(--warn)"
            sub="vulnerabilities"
          />
          <ScoreCard label="Files Affected" value={fileCount || sev.total || 0} color="var(--text)" sub="source files" small />
        </div>

        {/* ── Section Title ────────────────────────────────── */}
        <SectionTitle>Findings by File</SectionTitle>

        {/* ── Rate Limit / API Error Banner ───────────────── */}
        {data.errors && data.errors.length > 0 && (
          <div style={{
            background:   "rgba(245,166,35,0.08)",
            border:       "1px solid rgba(245,166,35,0.3)",
            borderRadius: 12,
            padding:      "16px 20px",
            marginBottom: 24,
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <span style={{ fontSize: "1.2rem" }}>⚠️</span>
              <strong style={{ color: "var(--warn)", fontFamily: "var(--font-display)", fontSize: "0.9rem" }}>
                Some files could not be analyzed — API rate limit reached
              </strong>
            </div>
            <p style={{ fontSize: "0.83rem", color: "var(--muted)", lineHeight: 1.6, marginBottom: 14 }}>
              The following files were skipped because Groq returned a rate limit error.
              Wait a moment and re-upload the archive to retry.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              {data.errors.map((e, i) => (
                <div key={i} style={{
                  display:      "flex",
                  alignItems:   "center",
                  gap:          10,
                  background:   "var(--surface2)",
                  border:       "1px solid var(--border)",
                  borderLeft:   "3px solid var(--warn)",
                  borderRadius: 8,
                  padding:      "10px 14px",
                }}>
                  <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "var(--accent)", flex: 1 }}>
                    📄 {e.file}
                  </span>
                  <span style={{ fontSize: "0.72rem", color: "var(--warn)", whiteSpace: "nowrap" }}>
                    Rate limited
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Findings ────────────────────────────────────── */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12, marginBottom: 28 }}>
          {data.findings && data.findings.length ? (
            Object.entries(grouped).map(([fileName, findings]) => (
              <FileGroup
                key={fileName}
                fileName={fileName}
                findings={findings}
              />
            ))
          ) : data.errors && data.errors.length ? (
            <div style={{
              textAlign:    "center",
              padding:      "40px 24px",
              background:   "var(--surface)",
              border:       "1px dashed rgba(245,166,35,0.3)",
              borderRadius: 12,
            }}>
              <div style={{ fontSize: "2.5rem", marginBottom: 12 }}>🚫</div>
              <p style={{ color: "var(--muted)", fontSize: "0.88rem", lineHeight: 1.6 }}>
                No findings were collected because all files hit the rate limit.<br />
                Re-upload the archive to run a fresh scan.
              </p>
            </div>
          ) : data.rawReport ? (
            <pre style={{
              background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 12,
              padding: 20, fontFamily: "var(--font-mono)", fontSize: "0.78rem", color: "var(--muted)",
              whiteSpace: "pre-wrap", wordBreak: "break-all",
            }}>
              {data.rawReport}
            </pre>
          ) : (
            <p style={{ color: "var(--muted)", fontSize: "0.88rem" }}>No findings returned.</p>
          )}
        </div>

        {/* ── Raw n8n Output Toggle ─────────────────────────── */}
        {data.rawReport && (
          <div style={{ marginTop: 20 }}>
            <button
              onClick={() => setShowRaw(p => !p)}
              style={{
                background: "none", border: "1px solid var(--border)", color: "var(--muted)",
                cursor: "pointer", fontFamily: "var(--font-mono)", fontSize: "0.75rem",
                padding: "7px 14px", borderRadius: 8, marginBottom: 12,
              }}
            >
              {showRaw ? "{ } Hide raw n8n response" : "{ } Show raw n8n response"}
            </button>
            {showRaw && (
              <pre style={{
                background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 10,
                padding: 16, fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "var(--muted)",
                whiteSpace: "pre-wrap", wordBreak: "break-all", maxHeight: 300, overflowY: "auto",
              }}>
                {data.rawReport}
              </pre>
            )}
          </div>
        )}

        {/* ── Footer ──────────────────────────────────────── */}
        <div style={{ textAlign: "center", padding: 32, borderTop: "1px solid var(--border)", color: "var(--muted)", fontSize: "0.78rem", marginTop: 8 }}>
          VaultScan · Powered by n8n + Groq LLaMA 3.3 · Report ID: {data.id} · Generated {dt}
        </div>

      </div>
    </div>
  );
}

// ================================================================
// SUB-COMPONENTS
// ================================================================

function BackButton({ onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "flex", alignItems: "center", gap: 6,
        background:   "var(--surface2)",
        border:       `1px solid ${hovered ? "rgba(255,255,255,0.15)" : "var(--border)"}`,
        color:        hovered ? "var(--text)" : "var(--muted)",
        cursor:       "pointer",
        fontFamily:   "var(--font-body)",
        fontSize:     "0.82rem",
        padding:      "10px 16px",
        borderRadius: 10,
        transition:   "all 0.2s",
      }}
    >
      ← All Reports
    </button>
  );
}

function DownloadButton({ onClick }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display:      "flex",
        alignItems:   "center",
        gap:          8,
        background:   hovered ? "rgba(0,229,195,0.1)" : "none",
        border:       "1px solid var(--accent)",
        color:        "var(--accent)",
        cursor:       "pointer",
        fontFamily:   "var(--font-display)",
        fontWeight:   700,
        fontSize:     "0.85rem",
        padding:      "10px 20px",
        borderRadius: 10,
        boxShadow:    hovered ? "0 0 20px rgba(0,229,195,0.15)" : "none",
        transition:   "all 0.2s",
        whiteSpace:   "nowrap",
      }}
    >
      ⬇ Download Report
    </button>
  );
}

function ScoreCard({ label, value, color, sub, small = false }) {
  return (
    <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 14, padding: 20 }}>
      <div style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.07em", color: "var(--muted)", marginBottom: 10 }}>
        {label}
      </div>
      <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: small ? "1.6rem" : "2rem", lineHeight: 1, color }}>
        {value}
      </div>
      <div style={{ fontSize: "0.75rem", color: "var(--muted)", marginTop: 4 }}>{sub}</div>
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <div style={{
      fontFamily:    "var(--font-display)",
      fontWeight:    700,
      fontSize:      "1rem",
      letterSpacing: "-0.01em",
      marginBottom:  16,
      display:       "flex",
      alignItems:    "center",
      gap:           10,
      color:         "var(--text)",
    }}>
      {children}
      <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
    </div>
  );
}

function FileGroup({ fileName, findings }) {
  const worst = worstSeverity(findings);
  return (
    <div>
      {/* File header bar */}
      <div style={{
        display:     "flex",
        alignItems:  "center",
        gap:         10,
        margin:      "24px 0 8px",
        padding:     "10px 16px",
        background:  "var(--surface2)",
        border:      "1px solid var(--border)",
        borderLeft:  `3px solid ${RISK_COLORS[worst]}`,
        borderRadius: 10,
      }}>
        <span style={{ fontSize: "1rem" }}>📄</span>
        <span style={{ fontFamily: "var(--font-mono)", fontSize: "0.82rem", color: "var(--accent)", flex: 1, wordBreak: "break-all" }}>
          {fileName}
        </span>
        <span style={{ fontSize: "0.7rem", color: "var(--muted)", whiteSpace: "nowrap" }}>
          {findings.length} issue{findings.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Finding cards */}
      {findings.map(f => (
        <FindingCard key={f.id} finding={f} />
      ))}
    </div>
  );
}

function FindingCard({ finding: f }) {
  const lineRef = formatLineRef(f.file);
  const badge   = SEV_BADGE_COLORS[f.severity] || SEV_BADGE_COLORS.low;

  return (
    <div style={{
      background:   "var(--surface)",
      border:       "1px solid var(--border)",
      borderLeft:   `3px solid ${RISK_COLORS[f.severity] || "var(--muted)"}`,
      borderRadius: 12,
      padding:      "18px 20px",
      marginLeft:   14,
    }}>
      {/* Name + severity badge */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 12, marginBottom: 8 }}>
        <div style={{ fontWeight: 600, fontSize: "0.9rem" }}>{f.name}</div>
        <div style={{
          display:       "flex",
          alignItems:    "center",
          fontSize:      "0.72rem",
          fontWeight:    700,
          textTransform: "uppercase",
          letterSpacing: "0.06em",
          padding:       "3px 10px",
          borderRadius:  100,
          flexShrink:    0,
          background:    badge.bg,
          color:         badge.fg,
        }}>
          {SEV_LABELS[f.severity] || f.severity}
        </div>
      </div>

      {/* Line reference */}
      {lineRef && (
        <div style={{ fontFamily: "var(--font-mono)", fontSize: "0.75rem", color: "var(--muted)", marginBottom: 8 }}>
          📍 {lineRef}
        </div>
      )}

      {/* Description */}
      <div style={{ fontSize: "0.83rem", color: "var(--muted)", lineHeight: 1.6 }}>
        {f.description}
      </div>

      {/* Recommendation */}
      <div style={{ marginTop: 10, padding: "10px 14px", background: "var(--surface2)", borderRadius: 8, fontSize: "0.8rem", color: "var(--text)", lineHeight: 1.5 }}>
        <strong style={{ color: "var(--accent)" }}>Recommendation:</strong> {f.recommendation}
      </div>
    </div>
  );
}
