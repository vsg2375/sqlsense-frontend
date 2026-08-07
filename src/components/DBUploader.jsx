import { useState, useRef } from "react"
import axios from "axios"

const API = "https://sqlsense-backend.onrender.com"

export default function DBUploader({ onUpload, currentDB, tableCount }) {
  const [dragging,  setDragging]  = useState(false)
  const [uploading, setUploading] = useState(false)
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

      {/* Drop zone */}
      <div
        onDragOver={e => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={e => { e.preventDefault(); setDragging(false); uploadFile(e.dataTransfer.files[0]) }}
        onClick={() => inputRef.current?.click()}
        className="relative rounded-xl p-4 text-center cursor-pointer transition-all duration-200 overflow-hidden"
        style={{
          border: `1px dashed ${dragging ? "rgba(110,231,247,0.5)" : "rgba(110,231,247,0.15)"}`,
          background: dragging ? "rgba(110,231,247,0.06)" : "rgba(110,231,247,0.02)",
        }}
      >
        <input ref={inputRef} type="file" accept=".db" className="hidden"
          onChange={e => uploadFile(e.target.files[0])} />

        {uploading ? (
          <div className="flex flex-col items-center gap-2">
            <div className="w-6 h-6 border-2 border-t-transparent rounded-full animate-spin"
              style={{ borderColor: "#6ee7f7", borderTopColor: "transparent" }} />
            <span className="text-xs font-mono" style={{ color: "#6ee7f7" }}>uploading...</span>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <span className="text-xl">🗄️</span>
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
