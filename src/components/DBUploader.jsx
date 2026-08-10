import { useState, useRef } from "react"
import axios from "axios"

const API = "https://sqlsense-backend.onrender.com"

export default function DBUploader({ onUpload, currentDB, tableCount }) {
  const [dragging,  setDragging]  = useState(false)
  const [uploading, setUploading] = useState(false)
  const [loadingDemo, setLoadingDemo] = useState(false)
  const [error,     setError]     = useState("")
  const inputRef = useRef()

  async function uploadFile(file) {
    if (!file) return
    if (!file.name.toLowerCase().endsWith(".db")) {
      setError("Only .db (SQLite) files supported.")
      return
    }
    setError("")
    setUploading(true)
    const form = new FormData()
    form.append("file", file)
    try {
      const { data } = await axios.post(`${API}/upload-db`, form, {
        headers: { "Content-Type": "multipart/form-data" }
      })
      onUpload(data)
    } catch (e) {
      setError(e.response?.data?.detail || "Upload failed.")
    } finally {
      setUploading(false)
    }
  }

  async function loadDemo() {
    setError("")
    setLoadingDemo(true)
    try {
      const { data } = await axios.post(`${API}/demo`)
      onUpload(data)
    } catch (e) {
      setError(e.response?.data?.detail || "Could not load demo.")
    } finally {
      setLoadingDemo(false)
    }
  }

  const busy = uploading || loadingDemo

  return (
    <div className="space-y-3">

      {/* Active DB badge */}
      {currentDB && (
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full pulse-dot" style={{ background: "#34d399" }} />
          <span className="text-[11px] font-mono truncate" style={{ color: "#64748b" }}>
            {currentDB}
          </span>
          {tableCount > 0 && (
            <span className="ml-auto text-[10px] font-mono px-2 py-0.5 rounded-full"
              style={{ background: "rgba(52,211,153,0.08)", color: "#34d399", border: "1px solid rgba(52,211,153,0.2)" }}>
              {tableCount}t
            </span>
          )}
        </div>
      )}

      {/* Try Demo button */}
      <button
        onClick={loadDemo}
        disabled={busy}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-40"
        style={{
          background: "linear-gradient(135deg, rgba(110,231,247,0.12), rgba(129,140,248,0.12))",
          border: "1px solid rgba(110,231,247,0.2)",
          color: "#6ee7f7",
        }}
        onMouseEnter={e => !busy && (e.currentTarget.style.background = "linear-gradient(135deg, rgba(110,231,247,0.2), rgba(129,140,248,0.2))")}
        onMouseLeave={e => e.currentTarget.style.background = "linear-gradient(135deg, rgba(110,231,247,0.12), rgba(129,140,248,0.12))"}
      >
        {loadingDemo ? (
          <>
            <div className="w-3.5 h-3.5 border-2 border-t-transparent rounded-full animate-spin"
              style={{ borderColor: "#6ee7f7", borderTopColor: "transparent" }} />
            loading demo...
          </>
        ) : (
          <>⚡ Try Demo Database</>
        )}
      </button>

      {/* Divider */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-px" style={{ background: "rgba(30,42,58,0.8)" }} />
        <span className="text-[10px] font-mono" style={{ color: "#334155" }}>or upload your own</span>
        <div className="flex-1 h-px" style={{ background: "rgba(30,42,58,0.8)" }} />
      </div>

      {/* Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); uploadFile(e.dataTransfer.files[0]) }}
        onClick={() => !busy && inputRef.current?.click()}
        className="relative rounded-xl p-4 text-center cursor-pointer transition-all duration-200"
        style={{
          border: `1px dashed ${dragging ? "rgba(110,231,247,0.5)" : "rgba(110,231,247,0.12)"}`,
          background: dragging ? "rgba(110,231,247,0.06)" : "rgba(110,231,247,0.02)",
          opacity: busy ? 0.5 : 1,
          pointerEvents: busy ? "none" : "auto",
        }}
      >
        <input ref={inputRef} type="file" accept=".db" className="hidden"
          onChange={e => uploadFile(e.target.files[0])} />

        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <div className="w-5 h-5 border-2 border-t-transparent rounded-full animate-spin"
              style={{ borderColor: "#6ee7f7", borderTopColor: "transparent" }} />
            <span className="text-xs font-mono" style={{ color: "#6ee7f7" }}>uploading...</span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <span className="text-lg">🗄️</span>
            <p className="text-xs font-medium" style={{ color: "#94a3b8" }}>
              Drop <span style={{ color: "#6ee7f7" }}>.db file</span> or click
            </p>
            <p className="text-[10px]" style={{ color: "#334155" }}>Any SQLite database</p>
          </div>
        )}
      </div>

      {error && <p className="text-[11px] font-mono" style={{ color: "#f87171" }}>{error}</p>}
    </div>
  )
}
