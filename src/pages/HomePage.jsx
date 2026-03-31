// ── HomePage.jsx ──────────────────────────────────────────────

import { useState } from "react";
import { formatSize } from "../utils/formatters.js";
import { useUpload }  from "../hooks/useUpload.js";
import Nav            from "../components/Nav.jsx";
import MenuCard       from "../components/MenuCard.jsx";

const STEPS = [
  "Sending archive to n8n webhook…",
  "Decompressing & splitting files",
  "Groq LLaMA analyzing each file",
  "Aggregating & building report",
];

/**
 * @param {{
 *   onLogout:       () => void,
 *   onOpenReports:  () => void,
 *   showToast:      (msg:string, type:string) => void,
 *   onReportReady:  (report:object) => void,
 * }} props
 */
export default function HomePage({ onLogout, onOpenReports, showToast, onReportReady }) {
  const [panelOpen, setPanelOpen] = useState(false);

  const upload = useUpload({ showToast, onReportReady });

  function saveUrl() {
    if (!upload.webhookUrl.trim()) { showToast("⚠️ Please enter a webhook URL", "error"); return; }
    sessionStorage.setItem("vs_webhook_url", upload.webhookUrl.trim());
    upload.setUrlSaved(true);
    showToast("✅ Webhook URL saved", "success");
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", minHeight: "100vh", position: "relative", zIndex: 1 }}>
      <Nav onHome={() => {}} onReports={onOpenReports} onLogout={onLogout} activeNav="home" />

      <div style={{ flex: 1, padding: "60px 48px", maxWidth: 920, margin: "0 auto", width: "100%" }}>

        {/* ── Hero ───────────────────────────────────────────── */}
        <div style={{ marginBottom: 56 }}>
          <div style={{
            display: "inline-flex", alignItems: "center", gap: 8,
            background: "rgba(0,229,195,0.08)", border: "1px solid rgba(0,229,195,0.2)",
            borderRadius: 100, padding: "6px 14px", fontSize: "0.75rem", fontWeight: 500,
            color: "var(--accent)", letterSpacing: "0.06em", textTransform: "uppercase", marginBottom: 20,
          }}>
            <div className="pulse-dot" style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--accent)" }} />
            AI-Powered · Groq LLaMA 3.3
          </div>

          <h1 style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: "clamp(2rem,4vw,3rem)", lineHeight: 1.1, letterSpacing: "-0.03em", marginBottom: 16 }}>
            Secure your code with<br />
            <em style={{ fontStyle: "normal", color: "var(--accent)" }}>intelligent scanning</em>
          </h1>

          <p style={{ color: "var(--muted)", fontSize: "1rem", lineHeight: 1.7, maxWidth: 540 }}>
            Upload your codebase as a ZIP or RAR archive. The n8n workflow decompresses it,
            filters source files, runs each file through <strong>Groq LLaMA 3.3</strong> for
            vulnerability analysis, and returns a structured report.
          </p>
        </div>

        {/* ── Menu Cards ─────────────────────────────────────── */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 40 }}>
          <MenuCard
            icon="📦"
            title="Upload Code for VA"
            desc="Submit your ZIP or RAR archive. The AI engine will scan every source file for security vulnerabilities."
            onClick={() => setPanelOpen(p => !p)}
          />
          <MenuCard
            icon="📊"
            title="View VA Reports"
            desc="Browse all previous scan reports, review detailed findings, and download assessments."
            onClick={onOpenReports}
            iconStyle={{ background: "rgba(91,106,245,0.1)", borderColor: "rgba(91,106,245,0.2)" }}
          />
        </div>

        {/* ── Upload Panel ────────────────────────────────────── */}
        {panelOpen && (
          <div className="slide-up" style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, overflow: "hidden" }}>

            {/* Panel Header */}
            <div style={{ padding: "20px 28px", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "0.95rem", display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ color: "var(--accent)" }}>01</span> Upload Code Archive
              </div>
              <button onClick={() => setPanelOpen(false)} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--muted)", fontSize: "1.1rem", padding: "4px 8px" }}>✕</button>
            </div>

            <div style={{ padding: 28 }}>

              {/* Webhook Banner */}
              <WebhookBanner
                webhookUrl={upload.webhookUrl}
                urlSaved={upload.urlSaved}
                onUrlChange={v => { upload.setWebhookUrl(v); upload.setUrlSaved(false); }}
                onSave={saveUrl}
              />

              {upload.uploadState === "idle" || upload.uploadState === "error" ? (
                <>
                  <DropZone
                    fileInputRef={upload.fileInputRef}
                    onFile={upload.handleFile}
                  />

                  {upload.selectedFile && (
                    <SelectedFile
                      file={upload.selectedFile}
                      onRemove={upload.removeFile}
                    />
                  )}

                  {upload.uploadState === "error" && upload.errorMsg && (
                    <UploadError msg={upload.errorMsg} onRetry={() => upload.setUploadState("idle")} />
                  )}

                  <UploadButton
                    disabled={!upload.selectedFile}
                    onClick={upload.startUpload}
                  />
                </>
              ) : (
                <ProgressView
                  steps={STEPS}
                  stepsDone={upload.stepsDone}
                  activeStep={upload.activeStep}
                  progress={upload.progress}
                  uploadState={upload.uploadState}
                  onViewReports={onOpenReports}
                />
              )}

            </div>
          </div>
        )}

      </div>
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────────────

function WebhookBanner({ webhookUrl, urlSaved, onUrlChange, onSave }) {
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 12, background: "rgba(91,106,245,0.08)", border: "1px solid rgba(91,106,245,0.25)", borderRadius: 12, padding: "14px 18px", marginBottom: 20 }}>
      <span style={{ fontSize: "1.1rem", flexShrink: 0, marginTop: 1 }}>🔗</span>
      <div style={{ fontSize: "0.8rem", lineHeight: 1.6, color: "var(--muted)" }}>
        <strong style={{ color: "var(--text)" }}>n8n Webhook URL</strong> — paste your webhook URL below. It will be saved for this session.<br />
        Your webhook path is <code style={{ color: "var(--accent)", fontFamily: "var(--font-mono)", fontSize: "0.78rem" }}>/webhook/va-assessment</code>
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 10 }}>
          <input
            value={webhookUrl}
            onChange={e => onUrlChange(e.target.value)}
            placeholder="https://your-n8n.com/webhook/va-assessment"
            style={{ flex: 1, background: "var(--bg)", border: "1px solid var(--border)", borderRadius: 8, padding: "8px 12px", color: "var(--accent)", fontFamily: "var(--font-mono)", fontSize: "0.75rem", outline: "none" }}
          />
          <button onClick={onSave} style={{ background: "rgba(0,229,195,0.1)", border: "1px solid rgba(0,229,195,0.25)", color: "var(--accent)", cursor: "pointer", fontFamily: "var(--font-body)", fontSize: "0.75rem", fontWeight: 600, padding: "8px 14px", borderRadius: 8, whiteSpace: "nowrap" }}>
            Save URL
          </button>
          {urlSaved && <span style={{ fontSize: "0.72rem", color: "var(--accent)" }}>✅ Saved</span>}
        </div>
      </div>
    </div>
  );
}

function DropZone({ fileInputRef, onFile }) {
  const [dragging, setDragging] = useState(false);
  return (
    <div
      onDragOver={e => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={e => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) onFile(f); }}
      onClick={() => fileInputRef.current?.click()}
      style={{ border: `2px dashed ${dragging ? "var(--accent)" : "var(--border)"}`, background: dragging ? "rgba(0,229,195,0.04)" : "transparent", borderRadius: 12, padding: "52px 28px", textAlign: "center", cursor: "pointer", transition: "all 0.25s" }}
    >
      <input ref={fileInputRef} type="file" accept=".zip,.rar" style={{ display: "none" }} onChange={e => { const f = e.target.files[0]; if (f) onFile(f); }} />
      <div style={{ fontSize: "2.5rem", marginBottom: 14 }}>🗜️</div>
      <h4 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1rem", marginBottom: 6 }}>Drop your archive here</h4>
      <p style={{ fontSize: "0.82rem", color: "var(--muted)" }}>or click to browse — ZIP and RAR supported</p>
      <div style={{ display: "flex", justifyContent: "center", gap: 8, marginTop: 16 }}>
        {[".zip", ".rar"].map(ext => (
          <span key={ext} style={{ background: "var(--surface2)", border: "1px solid var(--border)", borderRadius: 6, padding: "3px 10px", fontFamily: "var(--font-mono)", fontSize: "0.72rem", color: "var(--muted)" }}>{ext}</span>
        ))}
      </div>
    </div>
  );
}

function SelectedFile({ file, onRemove }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, background: "rgba(0,229,195,0.06)", border: "1px solid rgba(0,229,195,0.2)", borderRadius: 10, padding: "14px 18px", marginTop: 16 }}>
      <span style={{ fontSize: "1.4rem" }}>📁</span>
      <div style={{ flex: 1 }}>
        <div style={{ fontWeight: 500, fontSize: "0.88rem" }}>{file.name}</div>
        <div style={{ fontSize: "0.75rem", color: "var(--muted)", marginTop: 2 }}>{formatSize(file.size)}</div>
      </div>
      <button onClick={onRemove} style={{ background: "none", border: "none", color: "var(--muted)", cursor: "pointer", fontSize: "1rem" }}>✕</button>
    </div>
  );
}

function UploadError({ msg, onRetry }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, background: "rgba(245,75,75,0.08)", border: "1px solid rgba(245,75,75,0.25)", borderRadius: 10, padding: "14px 18px", marginTop: 16, fontSize: "0.83rem", color: "var(--danger)" }}>
      <span style={{ flex: 1 }}>{msg}</span>
      <button onClick={onRetry} style={{ background: "none", border: "1px solid rgba(245,75,75,0.4)", color: "var(--danger)", cursor: "pointer", fontSize: "0.75rem", padding: "5px 12px", borderRadius: 7 }}>Retry</button>
    </div>
  );
}

function UploadButton({ disabled, onClick }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        width: "100%", padding: 13,
        background: disabled ? "var(--surface2)" : "linear-gradient(135deg,var(--accent) 0%,#00b8a0 100%)",
        color: disabled ? "var(--muted)" : "#07080f",
        border: "none", borderRadius: 10,
        cursor: disabled ? "not-allowed" : "pointer",
        fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "0.95rem",
        marginTop: 20, display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      🔍 Start Vulnerability Assessment
    </button>
  );
}

function ProgressView({ steps, stepsDone, activeStep, progress, uploadState, onViewReports }) {
  return (
    <div className="fade-in" style={{ textAlign: "center", padding: 32 }}>
      <div className="bounce-in" style={{ fontSize: "3rem", marginBottom: 16 }}>✅</div>
      <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.3rem", marginBottom: 8, color: "var(--accent)" }}>Upload Successful!</h3>
      <p style={{ color: "var(--muted)", fontSize: "0.88rem", lineHeight: 1.6 }}>
        Your archive is being processed by the n8n + Groq pipeline.<br />
        Each source file is being individually analyzed.
      </p>

      {/* Progress bar */}
      <div style={{ background: "var(--surface2)", borderRadius: 100, height: 4, margin: "20px auto", maxWidth: 280, overflow: "hidden" }}>
        <div style={{ height: "100%", background: "var(--accent)", borderRadius: 100, width: `${progress}%`, transition: "width 0.4s ease", boxShadow: "0 0 8px var(--accent)" }} />
      </div>

      {/* Steps */}
      <div style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 320, margin: "0 auto" }}>
        {steps.map((label, i) => {
          const done   = stepsDone[i];
          const active = activeStep === i && !done;
          return (
            <div key={i} style={{
              display: "flex", alignItems: "center", gap: 10, fontSize: "0.82rem",
              color:      done ? "var(--accent)" : active ? "var(--text)" : "var(--muted)",
              padding:    "8px 12px", borderRadius: 8,
              background: done ? "rgba(0,229,195,0.05)" : "var(--surface2)",
              border:     `1px solid ${done ? "rgba(0,229,195,0.2)" : active ? "rgba(255,255,255,0.15)" : "var(--border)"}`,
              transition: "all 0.3s",
            }}>
              <div style={{
                width: 8, height: 8, borderRadius: "50%", flexShrink: 0,
                background: done ? "var(--accent)" : active ? "var(--warn)" : "var(--border)",
                boxShadow:  done ? "0 0 6px var(--accent)" : "none",
                animation:  active ? "pulse 1s infinite" : "none",
              }} />
              {label}
            </div>
          );
        })}
      </div>

      {uploadState === "done" && (
        <button
          onClick={onViewReports}
          className="fade-in"
          style={{
            display: "inline-flex", alignItems: "center", gap: 8, marginTop: 24,
            background: "var(--accent)", color: "#07080f", border: "none", borderRadius: 10,
            cursor: "pointer", fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "0.9rem", padding: "12px 24px",
          }}
        >
          📊 View Report →
        </button>
      )}
    </div>
  );
}
