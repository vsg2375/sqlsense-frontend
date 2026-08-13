import { useState } from "react";
import axios from "axios";
import QueryInput from "./components/QueryInput";
import SQLDisplay from "./components/SQLDisplay";
import ResultsTable from "./components/ResultsTable";
import Chart from "./components/Chart";
import QueryHistory from "./components/QueryHistory";
import DBUploader from "./components/DBUploader";

const API = "https://sqlsense-backend.onrender.com";

export default function App() {
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [historyTrigger, setHistoryTrigger] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentDB, setCurrentDB] = useState(null);
  const [tableCount, setTableCount] = useState(0);
  const [schema, setSchema] = useState("");
  const [showSchema, setShowSchema] = useState(false);
  const [suggestions, setSuggestions] = useState([]);

  function handleResult(data) {
    setResult(data);
    if (data) setHistoryTrigger((t) => t + 1);
  }

  // Fetch 3 fresh suggestions from Gemini for whatever DB was just loaded
  async function fetchSuggestions(demoQuestions) {
    // Demo mode: use pre-written questions instantly (no Gemini call)
    if (demoQuestions?.length) {
      setSuggestions(demoQuestions.slice(0, 3));
      return;
    }
    // Uploaded DB: ask Gemini for schema-aware suggestions
    try {
      const { data } = await axios.get(`${API}/suggest`);
      setSuggestions((data.suggestions || []).slice(0, 3));
    } catch {
      setSuggestions([]);
    }
  }

  function handleUpload(data) {
    setCurrentDB(data.tables?.join(", ") || "uploaded.db");
    setTableCount(data.table_count || 0);
    setSchema(data.schema || "");
    setShowSchema(true);
    setResult(null);
    setSuggestions([]); // clear old suggestions immediately
    setHistoryTrigger((t) => t + 1);
    fetchSuggestions(data.demo_questions); // fetch fresh ones for new DB
  }

  function handleHistorySelect(item) {
    setResult({
      question: item.question,
      sql: item.sql,
      was_corrected: item.was_corrected,
      attempts: item.attempts,
      columns: [],
      rows: [],
      row_count: item.row_count,
      chart_type: "none",
      chart_config: null,
      error: item.success ? null : "This query previously failed.",
      fromHistory: true,
    });
  }

  return (
    <div
      className="min-h-screen bg-grid flex flex-col"
      style={{ background: "#080b14" }}
    >
      {/* Header */}
      <header
        className="relative flex items-center justify-between px-6 py-4 flex-shrink-0"
        style={{
          borderBottom: "1px solid rgba(30,42,58,0.8)",
          background: "rgba(8,11,20,0.8)",
          backdropFilter: "blur(12px)",
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
            style={{
              background:
                "linear-gradient(135deg, rgba(110,231,247,0.15), rgba(129,140,248,0.15))",
              border: "1px solid rgba(110,231,247,0.2)",
            }}
          >
            ⚡
          </div>
          <div>
            <h1 className="font-display font-bold text-lg tracking-tight gradient-text">
              SQLSense
            </h1>
            <p className="text-[10px] font-mono" style={{ color: "#334155" }}>
              natural language → sql
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div
            className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-mono"
            style={{
              background: "rgba(52,211,153,0.06)",
              border: "1px solid rgba(52,211,153,0.15)",
              color: "#34d399",
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full pulse-dot"
              style={{ background: "#34d399" }}
            />
            gemini-2.5-flash
          </div>
          <button
            onClick={() => setSidebarOpen((o) => !o)}
            className="px-3 py-1.5 rounded-lg text-xs font-mono transition-all"
            style={{
              background: "rgba(30,42,58,0.6)",
              color: "#475569",
              border: "1px solid rgba(30,42,58,0.8)",
            }}
            onMouseEnter={(e) => (e.target.style.color = "#e2e8f0")}
            onMouseLeave={(e) => (e.target.style.color = "#475569")}
          >
            {sidebarOpen ? "hide" : "show"} sidebar
          </button>
        </div>
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        {sidebarOpen && (
          <aside
            className="w-64 flex-shrink-0 flex flex-col overflow-hidden"
            style={{
              borderRight: "1px solid rgba(30,42,58,0.8)",
              background: "rgba(13,18,32,0.6)",
            }}
          >
            <div
              className="p-4"
              style={{ borderBottom: "1px solid rgba(30,42,58,0.8)" }}
            >
              <DBUploader
                onUpload={handleUpload}
                currentDB={currentDB}
                tableCount={tableCount}
              />
            </div>
            <QueryHistory
              onSelect={handleHistorySelect}
              refreshTrigger={historyTrigger}
            />
          </aside>
        )}

        {/* Main */}
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-3xl mx-auto space-y-5">
            {/* Query box */}
            <div
              className="rounded-2xl p-5"
              style={{
                background: "rgba(13,18,32,0.8)",
                border: "1px solid rgba(30,42,58,0.8)",
                backdropFilter: "blur(8px)",
              }}
            >
              <QueryInput
                onResult={handleResult}
                onLoading={setLoading}
                loading={loading}
                hasDB={!!currentDB}
                suggestions={suggestions}
              />
            </div>

            {/* Schema viewer */}
            {showSchema && schema && (
              <div
                className="slide-up rounded-2xl overflow-hidden"
                style={{ border: "1px solid rgba(52,211,153,0.15)" }}
              >
                <div
                  className="flex items-center justify-between px-4 py-2.5"
                  style={{
                    background: "rgba(52,211,153,0.04)",
                    borderBottom: "1px solid rgba(52,211,153,0.1)",
                  }}
                >
                  <span
                    className="text-[11px] font-mono"
                    style={{ color: "#34d399" }}
                  >
                    📋 schema · {tableCount} tables
                  </span>
                  <button
                    onClick={() => setShowSchema(false)}
                    className="text-[11px] font-mono transition-colors"
                    style={{ color: "#334155" }}
                    onMouseEnter={(e) => (e.target.style.color = "#e2e8f0")}
                    onMouseLeave={(e) => (e.target.style.color = "#334155")}
                  >
                    hide
                  </button>
                </div>
                <pre
                  className="p-4 text-[11px] font-mono overflow-x-auto"
                  style={{
                    background: "#0d1220",
                    color: "#64748b",
                    lineHeight: 1.8,
                  }}
                >
                  {schema}
                </pre>
              </div>
            )}

            {/* Loading skeleton */}
            {loading && (
              <div className="space-y-4">
                <div className="h-24 rounded-2xl shimmer" />
                <div className="h-64 rounded-2xl shimmer" />
              </div>
            )}

            {/* Results */}
            {!loading && result && (
              <div className="space-y-4 fade-in">
                <div className="flex items-center gap-2 px-1">
                  <span
                    className="text-xs font-mono"
                    style={{ color: "#334155" }}
                  >
                    query:
                  </span>
                  <span className="text-sm" style={{ color: "#94a3b8" }}>
                    "{result.question}"
                  </span>
                </div>

                {result.error && !result.fromHistory && (
                  <div
                    className="slide-up px-4 py-3 rounded-xl text-sm border font-mono"
                    style={{
                      background: "rgba(248,113,113,0.06)",
                      borderColor: "rgba(248,113,113,0.2)",
                      color: "#f87171",
                    }}
                  >
                    {result.error}
                  </div>
                )}

                <SQLDisplay
                  sql={result.sql}
                  wasCorrected={result.was_corrected}
                  attempts={result.attempts}
                />

                {result.fromHistory && (
                  <div
                    className="px-4 py-3 rounded-xl text-xs font-mono"
                    style={{
                      background: "rgba(30,42,58,0.4)",
                      border: "1px solid rgba(30,42,58,0.8)",
                      color: "#475569",
                    }}
                  >
                    viewing from history — run again to see live results
                  </div>
                )}

                {!result.fromHistory && (
                  <>
                    <Chart
                      chartType={result.chart_type}
                      chartConfig={result.chart_config}
                      rows={result.rows}
                    />
                    {result.columns?.length > 0 && (
                      <ResultsTable
                        columns={result.columns}
                        rows={result.rows}
                        rowCount={result.row_count}
                      />
                    )}
                  </>
                )}
              </div>
            )}

            {/* Empty state */}
            {!loading && !result && (
              <div className="text-center py-24 fade-in">
                <div className="float text-5xl mb-5">🗄️</div>
                <h2
                  className="font-display font-semibold text-lg mb-2"
                  style={{ color: "#334155" }}
                >
                  {currentDB
                    ? "Ask anything about your data"
                    : "Upload a database to begin"}
                </h2>
                <p className="text-sm font-mono" style={{ color: "#1e2a3a" }}>
                  {currentDB
                    ? "Type a question above or pick a suggestion"
                    : "Drag a .db file into the sidebar →"}
                </p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
