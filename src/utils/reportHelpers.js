// ── reportHelpers.js ─────────────────────────────────────────
// Pure functions for transforming and querying report data.

/**
 * Calculate a weighted security score from a findings array.
 * @param {Array} findings
 * @returns {number} 0–100
 */
export function calcScore(findings) {
  let score = 100;
  for (const f of findings) {
    const sev = (f.severity || "").toLowerCase();
    if      (sev === "critical") score -= 18;
    else if (sev === "high")     score -= 9;
    else if (sev === "medium")   score -= 4;
    else                         score -= 1;
  }
  return Math.max(0, Math.min(100, score));
}

/**
 * Build a summary object from a findings array.
 * @param {Array} findings
 * @returns {{ critical:number, high:number, medium:number, low:number, total:number }}
 */
export function buildSummary(findings) {
  const s = { critical: 0, high: 0, medium: 0, low: 0, total: findings.length };
  for (const f of findings) {
    const k = (f.severity || "low").toLowerCase();
    s[k] = (s[k] || 0) + 1;
  }
  return s;
}

/**
 * Normalize an arbitrary n8n webhook response into our report shape.
 * Handles: correct shape, wrapped array, structuredReport text, unknown blob.
 *
 * @param {any} data        Raw JSON from n8n
 * @param {string} filename Original filename from the upload
 * @returns {Object}        Normalized report object
 */
export function normalizeResponse(data, filename) {
  if (Array.isArray(data)) data = data[0] || {};

  if (Array.isArray(data.findings)) {
    return {
      filename:  data.filename  || filename,
      scannedAt: data.scannedAt || new Date().toISOString(),
      score:     typeof data.score === "number" ? data.score : calcScore(data.findings),
      summary:   data.summary   || buildSummary(data.findings),
      findings:  data.findings.map((f, i) => ({
        id:             f.id              || i + 1,
        severity:       (f.severity       || "medium").toLowerCase(),
        name:           f.name            || "Issue",
        file:           f.file            || filename,
        description:    f.description     || "",
        recommendation: f.recommendation  || "",
      })),
    };
  }

  // Fallback: treat whatever came back as a raw text report
  const raw = data.structuredReport || data.text || data.output || "";
  return {
    filename,
    scannedAt: new Date().toISOString(),
    score:     null,
    summary:   { critical: 0, high: 0, medium: 0, low: 0, total: 0 },
    findings:  [],
    rawReport: raw || JSON.stringify(data, null, 2),
  };
}

/**
 * Group an array of findings by their source filename.
 * The file field is expected to be "filename.ext:LineXX".
 *
 * @param {Array} findings
 * @returns {Object} key = filename, value = findings[]
 */
export function groupFindingsByFile(findings) {
  const grouped = {};
  for (const f of findings) {
    const key = (f.file || "unknown").split(":")[0].trim();
    if (!grouped[key]) grouped[key] = [];
    grouped[key].push(f);
  }
  return grouped;
}

/**
 * Extract and format the line reference from a finding's file field.
 * "src/app.js:42"      → "Line 42"
 * "src/app.js:Line 42" → "Line 42"
 * "src/app.js"         → ""
 *
 * @param {string} file
 * @returns {string}
 */
export function formatLineRef(file) {
  if (!file || !file.includes(":")) return "";
  const raw = file.split(":").slice(1).join(":").trim();
  return "Line " + raw.replace(/^[Ll]ine\s*/, "").trim();
}

/**
 * Determine the worst severity among a list of findings.
 * @param {Array} findings
 * @returns {"critical"|"high"|"medium"|"low"}
 */
export function worstSeverity(findings) {
  const order = ["critical", "high", "medium", "low"];
  return order.find(s => findings.some(f => f.severity === s)) || "low";
}
