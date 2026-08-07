import { useState } from "react"

export default function ResultsTable({ columns, rows, rowCount }) {
  const [sortKey, setSortKey] = useState(null)
  const [sortDir, setSortDir] = useState("asc")
  const [page, setPage]       = useState(0)
  const PAGE = 10

  if (!columns?.length) return null

  function handleSort(key) {
    if (sortKey === key) setSortDir(d => d === "asc" ? "desc" : "asc")
    else { setSortKey(key); setSortDir("asc") }
    setPage(0)
  }

  let sorted = [...rows]
  if (sortKey) {
    sorted.sort((a, b) => {
      const av = a[sortKey], bv = b[sortKey]
      if (av == null) return 1; if (bv == null) return -1
      const r = typeof av === "number" ? av - bv : String(av).localeCompare(String(bv))
      return sortDir === "asc" ? r : -r
    })
  }

  const totalPages = Math.ceil(sorted.length / PAGE)
  const pageRows   = sorted.slice(page * PAGE, (page + 1) * PAGE)

  function fmt(val) {
    if (val == null) return <span style={{ color: "#334155", fontStyle: "italic" }}>null</span>
    if (typeof val === "number") return <span className="font-mono">{val.toLocaleString()}</span>
    return String(val)
  }

  return (
    <div className="slide-up rounded-2xl overflow-hidden border" style={{ borderColor: "rgba(129,140,248,0.15)" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3"
        style={{ background: "rgba(129,140,248,0.04)", borderBottom: "1px solid rgba(129,140,248,0.1)" }}>
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-mono" style={{ color: "#818cf8" }}>results</span>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono border"
            style={{ background: "rgba(129,140,248,0.08)", borderColor: "rgba(129,140,248,0.2)", color: "#818cf8" }}>
            {rowCount} {rowCount === 1 ? "row" : "rows"}
          </span>
        </div>
        {totalPages > 1 && (
          <span className="text-[11px] font-mono" style={{ color: "#334155" }}>
            {page + 1} / {totalPages}
          </span>
        )}
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(129,140,248,0.1)" }}>
              {columns.map(col => (
                <th key={col.key} onClick={() => handleSort(col.key)}
                  className="px-5 py-3 text-left cursor-pointer select-none whitespace-nowrap transition-colors group"
                  style={{ color: sortKey === col.key ? "#818cf8" : "#475569" }}>
                  <span className="flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider">
                    {col.label}
                    <span style={{ opacity: sortKey === col.key ? 1 : 0.3 }}>
                      {sortKey === col.key ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
                    </span>
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row, i) => (
              <tr key={i} className="transition-colors"
                style={{ borderBottom: "1px solid rgba(30,42,58,0.8)" }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(129,140,248,0.04)"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                {columns.map(col => (
                  <td key={col.key} className="px-5 py-3 whitespace-nowrap" style={{ color: "#cbd5e1" }}>
                    {fmt(row[col.key])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 px-4 py-3"
          style={{ borderTop: "1px solid rgba(30,42,58,0.8)", background: "rgba(13,18,32,0.5)" }}>
          <button onClick={() => setPage(p => Math.max(0, p - 1))} disabled={page === 0}
            className="px-3 py-1.5 text-xs rounded-lg font-mono transition-all disabled:opacity-30"
            style={{ background: "rgba(129,140,248,0.08)", border: "1px solid rgba(129,140,248,0.15)", color: "#818cf8" }}>
            ← prev
          </button>
          {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => (
            <button key={i} onClick={() => setPage(i)}
              className="w-8 h-8 text-xs rounded-lg font-mono transition-all"
              style={{
                background: page === i ? "rgba(129,140,248,0.2)" : "transparent",
                border: page === i ? "1px solid rgba(129,140,248,0.4)" : "1px solid transparent",
                color: page === i ? "#818cf8" : "#475569",
              }}>
              {i + 1}
            </button>
          ))}
          <button onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} disabled={page === totalPages - 1}
            className="px-3 py-1.5 text-xs rounded-lg font-mono transition-all disabled:opacity-30"
            style={{ background: "rgba(129,140,248,0.08)", border: "1px solid rgba(129,140,248,0.15)", color: "#818cf8" }}>
            next →
          </button>
        </div>
      )}
    </div>
  )
}
