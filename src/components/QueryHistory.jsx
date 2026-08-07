import { useEffect, useState } from "react"
import axios from "axios"

const API = "https://sqlsense-backend.onrender.com"

export default function QueryHistory({ onSelect, refreshTrigger }) {
  const [history, setHistory] = useState([])

  useEffect(() => {
    axios.get(`${API}/history?limit=50`)
      .then(r => setHistory(r.data.history || []))
      .catch(() => {})
  }, [refreshTrigger])

  async function del(e, id) {
    e.stopPropagation()
    await axios.delete(`${API}/history/${id}`).catch(() => {})
    setHistory(h => h.filter(i => i.id !== id))
  }

  function ago(d) {
    const s = (Date.now() - new Date(d + " UTC")) / 1000
    if (s < 60) return "now"
    if (s < 3600) return `${Math.floor(s/60)}m`
    if (s < 86400) return `${Math.floor(s/3600)}h`
    return `${Math.floor(s/86400)}d`
  }

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="px-4 py-3 flex items-center justify-between"
        style={{ borderBottom: "1px solid rgba(30,42,58,0.8)" }}>
        <span className="text-[11px] font-mono uppercase tracking-widest" style={{ color: "#334155" }}>history</span>
        <span className="text-[10px] font-mono px-2 py-0.5 rounded-full"
          style={{ background: "rgba(30,42,58,0.8)", color: "#475569" }}>
          {history.length}
        </span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {history.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <p className="text-xs font-mono" style={{ color: "#334155" }}>no queries yet</p>
          </div>
        ) : (
          <ul>
            {history.map(item => (
              <li key={item.id} onClick={() => onSelect(item)}
                className="group px-4 py-3 cursor-pointer transition-colors relative"
                style={{ borderBottom: "1px solid rgba(30,42,58,0.5)" }}
                onMouseEnter={e => e.currentTarget.style.background = "rgba(129,140,248,0.04)"}
                onMouseLeave={e => e.currentTarget.style.background = "transparent"}>

                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-[13px] truncate" style={{ color: "#cbd5e1" }}>{item.question}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                        style={{ background: item.success ? "#34d399" : "#f87171" }} />
                      <span className="text-[10px] font-mono" style={{ color: "#475569" }}>{ago(item.created_at)}</span>
                      {item.row_count > 0 && (
                        <span className="text-[10px] font-mono" style={{ color: "#334155" }}>
                          {item.row_count}r
                        </span>
                      )}
                      {item.was_corrected ? (
                        <span className="text-[10px] font-mono" style={{ color: "#fbbf24" }}>fixed</span>
                      ) : null}
                    </div>
                  </div>
                  <button onClick={e => del(e, item.id)}
                    className="opacity-0 group-hover:opacity-100 transition-opacity text-[11px] px-1.5 py-0.5 rounded"
                    style={{ color: "#475569" }}
                    onMouseEnter={e => e.target.style.color = "#f87171"}
                    onMouseLeave={e => e.target.style.color = "#475569"}>
                    ✕
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
