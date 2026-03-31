// ── useToast.js ──────────────────────────────────────────────
// Custom hook that manages a stack of auto-dismissing toast notifications.

import { useState, useCallback } from "react";

/**
 * @typedef {Object} Toast
 * @property {number} id
 * @property {string} msg
 * @property {"success"|"error"|""} type
 */

const TOAST_DURATION_MS = 3500;

/**
 * Returns `toasts` array and a `showToast(msg, type)` function.
 *
 * Usage:
 *   const { toasts, showToast } = useToast();
 *   showToast("✅ Done!", "success");
 */
export function useToast() {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((msg, type = "") => {
    const id = Date.now() + Math.random(); // unique even for rapid calls
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(
      () => setToasts(prev => prev.filter(t => t.id !== id)),
      TOAST_DURATION_MS
    );
  }, []);

  return { toasts, showToast };
}
