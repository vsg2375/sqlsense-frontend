import {
  BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  ScatterChart, Scatter, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer
} from "recharts"

const COLORS = ["#6ee7f7","#818cf8","#34d399","#fbbf24","#f87171","#a78bfa","#fb7185","#38bdf8"]

const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="rounded-xl px-3 py-2 text-xs font-mono shadow-2xl"
      style={{ background: "#0d1220", border: "1px solid rgba(110,231,247,0.15)", color: "#e2e8f0" }}>
      {label && <p className="mb-1" style={{ color: "#64748b" }}>{label}</p>}
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || p.fill }}>
          {p.name}: <strong>{typeof p.value === "number" ? p.value.toLocaleString() : p.value}</strong>
        </p>
      ))}
    </div>
  )
}

const axisStyle = { fill: "#475569", fontSize: 11, fontFamily: "JetBrains Mono" }

export default function Chart({ chartType, chartConfig, rows }) {
  if (!chartType || chartType === "none" || !chartConfig || !rows?.length) return null

  const icons = { bar: "▬", pie: "◕", line: "∿", scatter: "⁘" }
  const names = { bar: "Bar Chart", pie: "Pie Chart", line: "Line Chart", scatter: "Scatter Plot" }

  return (
    <div className="slide-up rounded-2xl overflow-hidden border" style={{ borderColor: "rgba(52,211,153,0.15)" }}>
      <div className="flex items-center gap-2 px-5 py-3"
        style={{ background: "rgba(52,211,153,0.04)", borderBottom: "1px solid rgba(52,211,153,0.1)" }}>
        <span style={{ color: "#34d399", fontSize: 13 }}>{icons[chartType]}</span>
        <span className="text-[11px] font-mono" style={{ color: "#34d399" }}>{names[chartType]}</span>
        <span className="text-[11px] font-mono" style={{ color: "#334155" }}>
          · {chartConfig.x_label || chartConfig.name_key} vs {chartConfig.y_label || chartConfig.data_key}
        </span>
      </div>

      <div className="p-5" style={{ background: "#0d1220" }}>
        <ResponsiveContainer width="100%" height={300}>
          {chartType === "bar" ? (
            <BarChart data={rows} margin={{ top: 5, right: 20, left: 10, bottom: 45 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,42,58,0.8)" />
              <XAxis dataKey={chartConfig.x_key} tick={axisStyle} angle={-30} textAnchor="end"
                label={{ value: chartConfig.x_label, position: "insideBottom", offset: -32, ...axisStyle }} />
              <YAxis tick={axisStyle}
                label={{ value: chartConfig.y_label, angle: -90, position: "insideLeft", ...axisStyle }} />
              <Tooltip content={<Tip />} />
              <Bar dataKey={chartConfig.y_key} radius={[4,4,0,0]}>
                {rows.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.85} />)}
              </Bar>
            </BarChart>
          ) : chartType === "line" ? (
            <LineChart data={rows} margin={{ top: 5, right: 20, left: 10, bottom: 45 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,42,58,0.8)" />
              <XAxis dataKey={chartConfig.x_key} tick={axisStyle} angle={-30} textAnchor="end"
                label={{ value: chartConfig.x_label, position: "insideBottom", offset: -32, ...axisStyle }} />
              <YAxis tick={axisStyle}
                label={{ value: chartConfig.y_label, angle: -90, position: "insideLeft", ...axisStyle }} />
              <Tooltip content={<Tip />} />
              <Line type="monotone" dataKey={chartConfig.y_key} stroke="#6ee7f7" strokeWidth={2.5}
                dot={{ fill: "#6ee7f7", r: 4, strokeWidth: 0 }} activeDot={{ r: 6, fill: "#6ee7f7" }} />
            </LineChart>
          ) : chartType === "pie" ? (
            <PieChart>
              <Pie data={rows} dataKey={chartConfig.data_key} nameKey={chartConfig.name_key}
                cx="50%" cy="50%" outerRadius={110} innerRadius={40}
                paddingAngle={3}
                label={({ name, percent }) => `${name} ${(percent*100).toFixed(0)}%`}
                labelLine={{ stroke: "#334155" }}>
                {rows.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.9} />)}
              </Pie>
              <Tooltip content={<Tip />} />
              <Legend wrapperStyle={{ color: "#64748b", fontSize: 12, fontFamily: "JetBrains Mono" }} />
            </PieChart>
          ) : (
            <ScatterChart margin={{ top: 5, right: 20, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,42,58,0.8)" />
              <XAxis dataKey={chartConfig.x_key} tick={axisStyle} name={chartConfig.x_label} />
              <YAxis dataKey={chartConfig.y_key} tick={axisStyle} name={chartConfig.y_label} />
              <Tooltip content={<Tip />} cursor={{ stroke: "rgba(110,231,247,0.2)" }} />
              <Scatter data={rows} fill="#818cf8" fillOpacity={0.8} />
            </ScatterChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  )
}
