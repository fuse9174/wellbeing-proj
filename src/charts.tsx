import type { CSSProperties } from 'react'

const GRID = 'var(--border)'

export function StepsChart({ data }: { data: number[] }) {
  const W = 720, H = 240, L = 40, B = 24, max = 12000, bw = (W - L) / data.length
  const y = (v: number) => H - B - (v / max) * (H - B - 8)
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Steps per day for the last ${data.length} days; today ${data[data.length - 1].toLocaleString('en-US')}`}>
      {[0, 4000, 8000, 12000].map((v) => <g key={v}><line x1={L} x2={W} y1={y(v)} y2={y(v)} stroke={GRID} /><text x={L - 8} y={y(v) + 4} textAnchor="end">{v ? v / 1000 + 'k' : '0'}</text></g>)}
      <line x1={L} x2={W} y1={y(8000)} y2={y(8000)} stroke="var(--muted)" strokeDasharray="3 4" />
      {data.map((v, i) => <rect key={i} className="growy" style={{ '--i': i } as CSSProperties} x={L + i * bw + 2} y={y(v)} width={bw - 4} height={H - B - y(v)} rx={3} fill={i === data.length - 1 ? 'var(--primary)' : 'var(--bar)'} />)}
      <text x={W} y={y(data[data.length - 1]) - 8} textAnchor="end" style={{ fill: 'var(--foreground)' }}>{data[data.length - 1].toLocaleString('en-US')}</text>
    </svg>
  )
}

export function HeartChart({ min, max }: { min: number[]; max: number[] }) {
  const W = 360, H = 200, L = 32, B = 22, lo = 40, hi = 160, bw = (W - L) / min.length
  const y = (v: number) => H - B - ((v - lo) / (hi - lo)) * (H - B - 8)
  const peak = max.indexOf(Math.max(...max))
  return (
    <svg className="chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Hourly heart rate range today, peak ${max[peak]} bpm at ${String(peak).padStart(2, '0')}:00`}>
      {[60, 100, 140].map((v) => <g key={v}><line x1={L} x2={W} y1={y(v)} y2={y(v)} stroke={GRID} /><text x={L - 6} y={y(v) + 4} textAnchor="end">{v}</text></g>)}
      {min.map((m, i) => <rect key={i} x={L + i * bw + 1.5} y={y(max[i])} width={bw - 3} height={y(m) - y(max[i])} rx={2} fill={i === peak ? 'var(--primary)' : 'var(--bar)'} />)}
      {[0, 6, 12, 18].map((h) => <text key={h} x={L + h * bw} y={H - 6}>{String(h).padStart(2, '0')}</text>)}
    </svg>
  )
}
