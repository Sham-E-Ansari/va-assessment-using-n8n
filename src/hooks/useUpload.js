// ── useUpload.js ─────────────────────────────────────────────
// Encapsulates all file-upload logic: file validation, step animation,
// n8n webhook POST, and response normalization.

import { useState, useRef } from "react";
import { normalizeResponse } from "../utils/reportHelpers.js";

const STEP_DELAYS   = [0, 1500, 3500, 6000];
const STEP_PROGRESSES = [15, 40, 70, 90];

/**
 * @returns {{
 *   selectedFile, fileInputRef,
 *   webhookUrl, setWebhookUrl, urlSaved, setUrlSaved,
 *   uploadState, errorMsg, stepsDone, activeStep, progress,
 *   handleFile, removeFile, startUpload
 * }}
 */
export function useUpload({ showToast, onReportReady }) {
  const [webhookUrl,   setWebhookUrl]   = useState(() => sessionStorage.getItem("vs_webhook_url") || "");
  const [urlSaved,     setUrlSaved]     = useState(!!sessionStorage.getItem("vs_webhook_url"));
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadState,  setUploadState]  = useState("idle"); // idle | uploading | done | error
  const [errorMsg,     setErrorMsg]     = useState("");
  const [stepsDone,    setStepsDone]    = useState([false, false, false, false]);
  const [activeStep,   setActiveStep]   = useState(-1);
  const [progress,     setProgress]     = useState(0);

  const fileInputRef = useRef(null);

  // ── File validation ─────────────────────────────────────────
  function handleFile(file) {
    const ext = file.name.split(".").pop().toLowerCase();
    if (!["zip", "rar"].includes(ext)) {
      showToast("❌ Only .zip and .rar files are accepted", "error");
      return;
    }
    setSelectedFile(file);
    setErrorMsg("");
    setUploadState("idle");
  }

  function removeFile() {
    setSelectedFile(null);
    setUploadState("idle");
    setErrorMsg("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  // ── Step animation ──────────────────────────────────────────
  function runSteps() {
    setStepsDone([false, false, false, false]);
    setActiveStep(0);
    setProgress(STEP_PROGRESSES[0]);

    STEP_DELAYS.forEach((delay, i) => {
      setTimeout(() => {
        setActiveStep(i);
        setProgress(STEP_PROGRESSES[i]);
        if (i > 0) {
          setStepsDone(prev => {
            const next = [...prev];
            next[i - 1] = true;
            return next;
          });
        }
      }, delay);
    });
  }

  // ── Upload + webhook call ───────────────────────────────────
  async function startUpload() {
    const url = webhookUrl.trim() || sessionStorage.getItem("vs_webhook_url") || "";
    if (!url)          { showToast("⚠️ Enter your n8n webhook URL first", "error"); return; }
    if (!selectedFile) return;

    setUploadState("uploading");
    setErrorMsg("");
    runSteps();

    const fd = new FormData();
    fd.append("data", selectedFile, selectedFile.name);
    fd.append("filename", selectedFile.name);

    try {
      const res = await fetch(url, { method: "POST", body: fd });
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${res.statusText}`);

      let data = null;
      const text = await res.text();
      try { data = JSON.parse(text); } catch { data = null; }

      const report    = data && data.filename
        ? { ...data }
        : normalizeResponse(data || {}, selectedFile.name);
      report.id       = "r" + Date.now();

      setStepsDone([true, true, true, true]);
      setActiveStep(-1);
      setProgress(100);
      setUploadState("done");
      showToast("✅ Analysis complete!", "success");
      onReportReady(report);

    } catch (err) {
      setUploadState("error");
      setErrorMsg("Could not reach n8n webhook: " + err.message);
      setStepsDone([false, false, false, false]);
      setActiveStep(-1);
      setProgress(0);
    }
  }

  return {
    selectedFile, fileInputRef,
    webhookUrl, setWebhookUrl, urlSaved, setUrlSaved,
    uploadState, errorMsg, stepsDone, activeStep, progress,
    handleFile, removeFile, startUpload,
  };
}
