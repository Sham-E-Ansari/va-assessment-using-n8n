// ── Toast.jsx ────────────────────────────────────────────────
// Renders a stack of auto-dismissing toast notifications.
// Receives the `toasts` array from the useToast() hook.

/**
 * @param {{ toasts: Array<{ id:number, msg:string, type:string }> }} props
 */
export default function Toast({ toasts }) {
  if (!toasts.length) return null;

  return (
    <div style={{
      position: "fixed",
      bottom: 28,
      right: 28,
      zIndex: 999,
      display: "flex",
      flexDirection: "column",
      gap: 10,
    }}>
      {toasts.map(t => (
        <div
          key={t.id}
          style={{
            background:   "var(--surface2)",
            border:       `1px solid ${
              t.type === "success" ? "rgba(0,229,195,0.3)" :
              t.type === "error"   ? "rgba(245,75,75,0.3)"  :
              "var(--border)"
            }`,
            borderRadius: 12,
            padding:      "14px 20px",
            fontSize:     "0.84rem",
            color:        "var(--text)",
            boxShadow:    "0 8px 32px rgba(0,0,0,0.4)",
            maxWidth:     320,
            animation:    "toastSlide 0.35s cubic-bezier(0.34,1.56,0.64,1)",
          }}
        >
          {t.msg}
        </div>
      ))}
    </div>
  );
}
