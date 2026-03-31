// ── App.jsx ───────────────────────────────────────────────────
// Root component. Owns all global state and page routing.

import { useState }        from "react";
import { useToast }        from "./hooks/useToast.js";
import { downloadReport }  from "./utils/downloadReport.js";

import Toast              from "./components/Toast.jsx";
import LoginPage          from "./pages/LoginPage.jsx";
import HomePage           from "./pages/HomePage.jsx";
import ReportsPage        from "./pages/ReportsPage.jsx";
import ReportDetailPage   from "./pages/ReportDetailPage.jsx";

import "./styles/globals.css";

/**
 * Pages:  "login" | "home" | "reports" | "report"
 */
export default function App() {
  const [page,         setPage]         = useState("login");
  const [reports,      setReports]      = useState([]);
  const [activeReport, setActiveReport] = useState(null);

  const { toasts, showToast } = useToast();

  // ── Auth ──────────────────────────────────────────────────
  function handleLogin() {
    setPage("home");
    showToast("✅ Welcome back!", "success");
  }

  function handleLogout() {
    setPage("login");
    setReports([]);
    setActiveReport(null);
    showToast("👋 Signed out", "");
  }

  // ── Report management ─────────────────────────────────────
  function handleReportReady(report) {
    setReports(prev => [report, ...prev]);
    setActiveReport(report);
  }

  function handleViewReport(report) {
    setActiveReport(report);
    setPage("report");
  }

  function handleDownload(report) {
    downloadReport(report);
    showToast("📄 Report downloaded", "success");
  }

  // ── Render ────────────────────────────────────────────────
  return (
    <>
      {page === "login" && (
        <LoginPage onLogin={handleLogin} />
      )}

      {page === "home" && (
        <HomePage
          onLogout={handleLogout}
          onOpenReports={() => setPage("reports")}
          showToast={showToast}
          onReportReady={handleReportReady}
        />
      )}

      {page === "reports" && (
        <ReportsPage
          reports={reports}
          onLogout={handleLogout}
          onHome={() => setPage("home")}
          onViewReport={handleViewReport}
          onDownload={handleDownload}
        />
      )}

      {page === "report" && activeReport && (
        <ReportDetailPage
          report={activeReport}
          onBack={() => setPage("reports")}
          onLogout={handleLogout}
          onDownload={() => handleDownload(activeReport)}
        />
      )}

      <Toast toasts={toasts} />
    </>
  );
}
