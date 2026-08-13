import { useState, useEffect, useRef } from "react"
import axios from "axios"

const API = "https://sqlsense-backend.onrender.com"

const PLACEHOLDERS = [
  "Which student scored highest in Physics?",
  "Show total revenue by product category...",
  "How many orders were placed last month?",
  "Find the top 5 customers by revenue...",
  "What is the average salary by department?",
]

export default function QueryInput({ onResult, onLoading, loading, hasDB, demoQuestions = [] }) {
  const [question, setQuestion]     = useState("")
  const [suggestions, setSuggestions] = useState([])
  const [error, setError]           = useState("")
  const [placeholder, setPlaceholder] = useState(PLACEHOLDERS[0])
  const [focused, setFocused]       = useState(false)
  const inputRef = useRef()

  // Rotate placeholder text
  useEffect(() => {
    let i = 0
    const id = setInterval(() => {
      i = (i + 1) % PLACEHOLDERS.length
      setPlaceholder(PLACEHOLDERS[i])
    }, 3000)
    return () => clearInterval(id)
  }, [])

  // Load suggestions when DB is uploaded
  useEffect(() => {
    if (!hasDB) return
    axios.get(`${API}/suggest`).then(r => setSuggestions(r.data.suggestions || [])).catch(() => {})
  }, [hasDB])

  async function handleSubmit() {
    const q = question.trim()
    if (!q || loading) return
    setError("")
    onLoading(true)
    try {
      const { data } = await axios.post(`${API}/query`, { question: q })
      onResult(data)
    } catch (e) {
      setError(e.response?.data?.detail || "Something went wrong. Try again.")
      onResult(null)
    } finally {
      onLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Main input */}
      <div className={`relative transition-all duration-300 ${focused ? "scale-[1.01]" : ""}`}>
        {/* Glow behind input when focused */}
        {focused && (
          <div className="absolute -inset-0.5 rounded-2xl bg-gradient-to-r from-cyan-500/20 via-indigo-500/20 to-emerald-500/20 blur-md transition-opacity" />
        )}
        <div className="relative flex items-center gap-2 bg-[#111827] border border-[#1e2a3a] rounded-2xl p-2 pl-4 transition-all"
          style={{ borderColor: focused ? "rgba(110,231,247,0.3)" : undefined }}>
          {/* Icon */}
          <span className="text-[#6ee7f7] text-lg flex-shrink-0">⚡</span>
          <input
            ref={inputRef}
            type="text"
            value={question}
            onChange={e => setQuestion(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSubmit()}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholder={placeholder}
            disabled={loading || !hasDB}
            className="flex-1 bg-transparent text-slate-100 placeholder-slate-600 text-[15px] focus:outline-none disabled:opacity-40 py-2"
          />
          {/* Loading spinner */}
          {loading && (
            <div className="flex items-center gap-2 px-3 text-xs text-[#6ee7f7]">
              <div className="w-4 h-4 border-2 border-[#6ee7f7] border-t-transparent rounded-full animate-spin" />
              <span className="hidden sm:block font-mono">querying...</span>
            </div>
          )}
          {/* Submit */}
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

      {/* Suggestion chips */}
      {suggestions.length > 0 && hasDB && (
        <div className="fade-in">
          <p className="text-[10px] text-[#334155] uppercase tracking-widest mb-2 font-mono">
            suggested queries
          </p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((s, i) => (
              <button
                key={i}
                onClick={() => { setQuestion(s); inputRef.current?.focus() }}
                disabled={loading}
                className="px-3 py-1.5 text-xs rounded-lg border transition-all disabled:opacity-40 font-mono max-w-[220px] truncate"
                style={{
                  background: "rgba(110,231,247,0.04)",
                  borderColor: "rgba(110,231,247,0.12)",
                  color: "#94a3b8",
                }}
                onMouseEnter={e => {
                  e.target.style.borderColor = "rgba(110,231,247,0.3)"
                  e.target.style.color = "#e2e8f0"
                  e.target.style.background = "rgba(110,231,247,0.08)"
                }}
                onMouseLeave={e => {
                  e.target.style.borderColor = "rgba(110,231,247,0.12)"
                  e.target.style.color = "#94a3b8"
                  e.target.style.background = "rgba(110,231,247,0.04)"
                }}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
