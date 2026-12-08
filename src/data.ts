// Sample data until the Health Auto Export endpoint exists. Shapes match the planned daily_metric/workout tables.
export const steps = [6120,7340,8210,5980,9120,10240,4310,7710,8030,8640,7120,6890,9460,11020,5230,7480,8190,7860,8920,9340,6410,7020,8470,8110,7650,9880,5710,7480,8230,8412]
export const hrMin = [56,54,53,53,54,58,92,76,70,66,72,68,74,70,66,64,78,70,68,64,62,60,58,56]
export const hrMax = [64,60,58,58,62,70,142,98,88,80,96,84,102,90,80,76,110,92,84,78,72,70,66,62]
export const sleep = { start: '23:18', end: '06:30', deep: 84, core: 220, rem: 98, awake: 30, avgMin: 384 }
export const workouts = [
  { id: 1, kind: 'Outdoor run', when: 'Mon 12/07 · 06:55', main: '5.2 km', sub: '31:40 · 612 kcal', tone: 'run' },
  { id: 2, kind: 'Strength training', when: 'Sat 12/05 · 17:30', main: '48:10', sub: '402 kcal', tone: 'gym' },
  { id: 3, kind: 'Walk', when: 'Fri 12/04 · 12:20', main: '2.9 km', sub: '38:05 · 164 kcal', tone: 'walk' },
  { id: 4, kind: 'Outdoor run', when: 'Wed 12/02 · 06:50', main: '6.1 km', sub: '37:12 · 701 kcal', tone: 'run' },
] as const
export const zones = [['Peak', 12], ['Cardio', 38], ['Aerobic', 61], ['Easy', 31]] as const
export const lastSync = '07:42'

export const avg = (a: number[]) => a.reduce((s, v) => s + v, 0) / a.length
/** "+6%" style change of `now` against `base`, rounded to a whole percent */
export const pct = (now: number, base: number) => Math.round(((now - base) / base) * 100)
export const hm = (min: number) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`
export const sleepTotal = (s: typeof sleep) => s.deep + s.core + s.rem
