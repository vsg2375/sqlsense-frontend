import { useState } from "react"
import { Light as SyntaxHighlighter } from "react-syntax-highlighter"
import sql from "react-syntax-highlighter/dist/esm/languages/hljs/sql"
import { atomOneDark } from "react-syntax-highlighter/dist/esm/styles/hljs"

SyntaxHighlighter.registerLanguage("sql", sql)

export default function SQLDisplay({ sql: sqlText, wasCorrected, attempts }) {
  const [copied, setCopied] = useState(false)
  if (!sqlText) return null

  function copy() {
    navigator.clipboard.writeText(sqlText)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="slide-up rounded-2xl overflow-hidden border" style={{ borderColor: "rgba(110,231,247,0.12)" }}>
      {/* Header bar */}
      <div className="flex items-center justify-between px-4 py-2.5"
        style={{ background: "rgba(110,231,247,0.04)", borderBottom: "1px solid rgba(110,231,247,0.08)" }}>
        <div className="flex items-center gap-3">
          {/* Traffic light dots */}
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
          </div>
          <span className="text-[11px] font-mono" style={{ color: "#6ee7f7" }}>generated.sql</span>
          {wasCorrected ? (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono border"
              style={{ background: "rgba(251,191,36,0.08)", borderColor: "rgba(251,191,36,0.2)", color: "#fbbf24" }}>
              auto-corrected · {attempts} {attempts === 1 ? "pass" : "passes"}
            </span>
          ) : (
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono border"
              style={{ background: "rgba(52,211,153,0.08)", borderColor: "rgba(52,211,153,0.2)", color: "#34d399" }}>
              ✓ first try
            </span>
          )}
        </div>
        <button onClick={copy}
          className="text-[11px] font-mono px-3 py-1 rounded-lg transition-all"
          style={{ color: copied ? "#34d399" : "#64748b" }}>
          {copied ? "✓ copied" : "copy"}
        </button>
      </div>

      {/* Code */}
      <div className="relative">
        <SyntaxHighlighter
          language="sql"
          style={atomOneDark}
          customStyle={{ margin: 0, padding: "1.1rem 1.25rem", background: "#0d1220", fontSize: "0.82rem", lineHeight: "1.7" }}
        >
          {sqlText}
        </SyntaxHighlighter>
      </div>
    </div>
  )
}
