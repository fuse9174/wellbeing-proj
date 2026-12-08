import { useState } from 'react'
import { avg, hm, hrMax, hrMin, lastSync, pct, sleep, sleepTotal, steps, workouts, zones } from './data'
import { HeartChart, StepsChart } from './charts'

const I = (d: string) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
const ICON = {
  overview: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z',
  source: 'M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5',
  sun: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM12 2v2M12 20v2M2 12h2M20 12h2',
  moon: 'M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z',
  up: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
  cal: 'M3 6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14H3zM16 2v4M8 2v4M3 10h18',
  warn: 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0ZM12 9v4M12 17h.01',
}
const TONE = { run: 'var(--primary)', gym: 'var(--blue)', walk: 'var(--sage)' }
type View = 'Overview' | 'Data sources'

export default function App() {
  const [view, setView] = useState<View>('Overview')
  const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'))
  const [range, setRange] = useState(30)
  const toggle = () => {
    const d = document.documentElement.classList.toggle('dark')
    localStorage.theme = d ? 'dark' : 'light'
    setDark(d)
  }
  const today = steps[steps.length - 1]
  const asleep = sleepTotal(sleep)
  const delta = asleep - sleep.avgMin
  const zmax = Math.max(...zones.map((z) => z[1]))

  return (
    <div className="shell">
      <aside aria-label="Sidebar">
        <div className="logo"><i>W</i><span>Welldone kit</span></div>
        <nav style={{ display: 'contents' }} aria-label="Views">
          {(['Overview', 'Data sources'] as View[]).map((v) => (
            <button key={v} className={'nav' + (v === view ? ' on' : '')} aria-current={v === view ? 'page' : undefined} title={v} onClick={() => setView(v)}>
              {I(v === 'Overview' ? ICON.overview : ICON.source)}<span>{v}</span>
            </button>
          ))}
        </nav>
      </aside>
      <main>
        <header>
          <h1>{view}</h1>
          <span className="pill sync" title="Sample data until a phone is connected"><span className="dot" /><span className="xs">Sample data · {lastSync}</span></span>
          <span className="pill">{I(ICON.cal)}{new Date().toLocaleDateString('en-CA').replaceAll('-', '/')}</span>
          <button className="pill theme" role="switch" aria-checked={dark} aria-label="Dark mode" onClick={toggle}>{I(ICON.sun)}{I(ICON.moon)}<b aria-hidden="true" /></button>
          <button className="pill dark1" title="Upload an Apple Health export (coming)" disabled style={{ opacity: .5, cursor: 'not-allowed' }}>{I(ICON.up)}Import export.zip</button>
        </header>

        {view === 'Data sources' ? (
          <section className="panel" style={{ maxWidth: 640 }}>
            <div className="ph"><div><h3>Health Auto Export</h3><p className="sub">Not connected</p></div></div>
            <p className="empty">The app shows sample numbers. Once the endpoint is live, set Health Auto Export to post here and this page will show the last data received.</p>
          </section>
        ) : (
          <div className="grid">
            <div className="s3 t2 rise" style={{ '--i': 0 } as React.CSSProperties}><button className="panel tile" title="Steps today"><span className="muted">Steps today</span><span className="n">{today.toLocaleString('en-US')}</span><span className="note"><span className="up">↑ {pct(today, avg(steps.slice(-8, -1)))}%</span> vs 7-day average ({Math.round(avg(steps.slice(-8, -1))).toLocaleString('en-US')})</span></button></div>
            <div className="s3 t2 rise" style={{ '--i': 1 } as React.CSSProperties}><button className="panel tile" title="Resting heart rate"><span className="muted">Resting heart rate</span><span className="n">58<small>bpm</small></span><span className="note"><span className="up">↓ 2 bpm</span> vs 30-day average (60)</span></button></div>
            <div className="s3 t2 rise" style={{ '--i': 2 } as React.CSSProperties}><button className="panel tile" title="Overnight heart rate variability (SDNN)"><span className="muted">Heart rate variability</span><span className="n">46<small>ms</small></span><span className="note">↓ 4 ms vs 30-day average (50)</span></button></div>

            <div className="s3 t2 rise" style={{ '--i': 3 } as React.CSSProperties}>
              <section className="panel moment" style={{ height: '100%' }}>
                <span style={{ opacity: .85 }}>Sleep last night</span>
                <div className="big">{hm(asleep)}<small>h</small></div>
                <p className="xs" style={{ margin: '8px 0 12px' }}>{sleep.start} to {sleep.end} · {Math.abs(delta)} min {delta >= 0 ? 'more' : 'less'} than your 7-day average</p>
                <div className="stages" role="img" aria-label={`Deep ${hm(sleep.deep)}, core ${hm(sleep.core)}, REM ${hm(sleep.rem)}, awake ${hm(sleep.awake)}`}>
                  <span style={{ flex: sleep.deep, background: '#fff' }} /><span style={{ flex: sleep.core, background: 'rgb(255 255 255/.6)' }} /><span style={{ flex: sleep.rem, background: '#f3b27a' }} /><span style={{ flex: sleep.awake, background: 'rgb(255 255 255/.25)' }} />
                </div>
                <div className="legend"><span><i style={{ background: '#fff' }} />Deep {hm(sleep.deep)}</span><span><i style={{ background: 'rgb(255 255 255/.6)' }} />Core {hm(sleep.core)}</span><span><i style={{ background: '#f3b27a' }} />REM {hm(sleep.rem)}</span><span><i style={{ background: 'rgb(255 255 255/.25)' }} />Awake {hm(sleep.awake)}</span></div>
              </section>
            </div>

            <section className="panel s8 rise" style={{ '--i': 4 } as React.CSSProperties}>
              <div className="ph"><div><h3>Steps</h3><p className="sub">Daily total, last {range} days · goal 8,000</p></div>
                <div className="seg" role="radiogroup" aria-label="Range">{[7, 30].map((r) => <button key={r} role="radio" aria-checked={range === r} onClick={() => setRange(r)}>{r} days</button>)}</div></div>
              <StepsChart data={steps.slice(-range)} key={range} />
            </section>
            <section className="panel s4 rise" style={{ '--i': 5 } as React.CSSProperties}>
              <div className="ph"><div><h3>Heart rate today</h3><p className="sub">Range per hour, bpm</p></div></div>
              <HeartChart min={hrMin} max={hrMax} />
            </section>

            <section className="panel s5 rise" style={{ '--i': 6 } as React.CSSProperties}>
              <div className="ph"><div><h3>Workouts<span className="mono xs muted" style={{ marginLeft: 4, fontWeight: 400 }}>({workouts.length})</span></h3><p className="sub">Last 7 days</p></div></div>
              {workouts.map((w) => (
                <div className="row" key={w.id}>
                  <span className="ic" style={{ '--c': TONE[w.tone] } as React.CSSProperties}>{I('M3 12h4l3-8 4 16 3-8h4')}</span>
                  <span><b>{w.kind}</b><span className="xs muted">{w.when}</span></span>
                  <span className="r mono"><b style={{ fontWeight: 400 }}>{w.main}</b><span className="xs muted">{w.sub}</span></span>
                </div>
              ))}
            </section>
            <section className="panel s7 rise" style={{ '--i': 7 } as React.CSSProperties}>
              <div className="ph"><div><h3>Heart rate zones this week</h3><p className="sub">Minutes in each zone, from workouts</p></div><span className="mono xs muted">{zones.reduce((s, z) => s + z[1], 0)} min · {workouts.length} workouts</span></div>
              {zones.map(([n, m], i) => (
                <div className="zone" key={n}><span>{n}</span><div className="bar"><span className="grow" style={{ '--i': i, width: `${(m / zmax) * 100}%`, background: i === 0 ? 'var(--primary)' : 'var(--bar)' } as React.CSSProperties} /></div><span className="mono xs muted" style={{ textAlign: 'right' }}>{m} min</span></div>
              ))}
            </section>
          </div>
        )}
        <p className="foot">{I(ICON.warn)}Sample data only. Nothing from your phone is connected yet</p>
      </main>
    </div>
  )
}
