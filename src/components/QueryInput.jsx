import { useState, useEffect, useRef } from "react";
import axios from "axios";

const API = "https://sqlsense-backend.onrender.com";

const PLACEHOLDERS = [
  "Which student scored highest in Physics?",
  "Show total revenue by product category...",
  "How many orders were placed last month?",
  "Find the top 5 employees by salary...",
  "What is the average rating by department?",
];

export default function QueryInput({
  onResult,
  onLoading,
  loading,
  hasDB,
  suggestions = [],
}) {
  const [question, setQuestion] = useState("");
  const [error, setError] = useState("");
  const [placeholder, setPlaceholder] = useState(PLACEHOLDERS[0]);
  const [focused, setFocused] = useState(false);
  const inputRef = useRef();

  // Rotate placeholder text
  useEffect(() => {
    let i = 0;
    const id = setInterval(() => {
      i = (i + 1) % PLACEHOLDERS.length;
      setPlaceholder(PLACEHOLDERS[i]);
    }, 3000);
    return () => clearInterval(id);
  }, []);

  async function handleSubmit() {
    const q = question.trim();
    if (!q || loading) return;
    setError("");
    onLoading(true);
    try {
      const { data } = await axios.post(`${API}/query`, { question: q });
      onResult(data);
    } catch (e) {
      setError(e.response?.data?.detail || "Something went wrong. Try again.");
      onResult(null);
    } finally {
      onLoading(false);
    }
  }

  // Show only 3 suggestions, full text visible — no truncation
  const visibleChips = suggestions.slice(0, 3);

  return (
    <div className="space-y-4">
      {/* Input row */}
      <div
        className={`relative transition-all duration-300 ${focused ? "scale-[1.01]" : ""}`}
      >
        {focused && (
          <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-cyan-500/20 via-indigo-500/20 to-emerald-500/20 blur-md" />
        )}
        <div
          className="relative flex items-center gap-2 bg-[#111827] border rounded-2xl p-2 pl-4 transition-all"
          style={{ borderColor: focused ? "rgba(110,231,247,0.3)" : "#1e2a3a" }}
        >
          <span className="text-[#6ee7f7] text-lg flex-shrink-0">⚡</span>
          <input
            ref={inputRef}
            type="text"
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={placeholder}
            disabled={loading || !hasDB}
            className="flex-1 bg-transparent text-slate-100 placeholder-slate-600 text-[15px] focus:outline-none disabled:opacity-40 py-2"
          />
          {loading && (
            <div className="flex items-center gap-2 px-3 text-xs text-[#6ee7f7]">
              <div className="w-4 h-4 border-2 border-[#6ee7f7] border-t-transparent rounded-full animate-spin" />
              <span className="hidden sm:block font-mono">querying...</span>
            </div>
          )}
          <button
            onClick={handleSubmit}
            disabled={loading || !question.trim() || !hasDB}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            style={{
              background: "linear-gradient(135deg, #6ee7f7, #818cf8)",
              color: "#080b14",
            }}
          >
            Run Query
          </button>
        </div>
      </div>

      {/* No DB warning */}
      {!hasDB && (
        <p className="text-xs text-[#64748b] text-center">
          ↑ Upload a SQLite database from the sidebar to start querying
        </p>
      )}

      {/* Error */}
      {error && (
        <div className="slide-up px-4 py-3 rounded-xl text-sm text-red-400 border border-red-900/50 bg-red-950/20">
          {error}
        </div>
      )}

      {/* Suggestion chips — max 3, full text, no truncation */}
      {visibleChips.length > 0 && hasDB && (
        <div className="fade-in space-y-2">
          <p
            className="text-[10px] uppercase tracking-widest font-mono"
            style={{ color: "#334155" }}
          >
            try asking
          </p>
          <div className="flex flex-col gap-2">
            {visibleChips.map((s, i) => (
              <button
                key={i}
                onClick={() => {
                  setQuestion(s);
                  inputRef.current?.focus();
                }}
                disabled={loading}
                className="text-left px-4 py-2.5 rounded-xl border text-sm transition-all disabled:opacity-40 w-full"
                style={{
                  background: "rgba(110,231,247,0.03)",
                  borderColor: "rgba(110,231,247,0.1)",
                  color: "#64748b",
                  whiteSpace: "normal",
                  wordBreak: "break-word",
                  lineHeight: "1.5",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "rgba(110,231,247,0.25)";
                  e.currentTarget.style.color = "#e2e8f0";
                  e.currentTarget.style.background = "rgba(110,231,247,0.07)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "rgba(110,231,247,0.1)";
                  e.currentTarget.style.color = "#64748b";
                  e.currentTarget.style.background = "rgba(110,231,247,0.03)";
                }}
              >
                <span style={{ color: "#6ee7f7", marginRight: "8px" }}>→</span>
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
