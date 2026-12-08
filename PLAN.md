# Wellbeing: Apple Health dashboard plan

## 1. Can a web app read Apple Health?

Not directly. HealthKit has no web or REST API. Only an app running on the iPhone can read it. So the web app needs the data pushed or uploaded to it.

| Path | How | Verdict |
|---|---|---|
| **B. Health Auto Export (HAE) → our endpoint** | The iOS app HAE (Premium, free trial) reads HealthKit and POSTs JSON to a URL on a schedule | **Phase 1.** Stays current without effort, and aggregates daily so iPhone and Watch are not double counted |
| **A. Upload `export.zip`** | Health app → Export All Health Data → upload, parse `export.xml` in the browser | Phase 2, optional. Exports reach 1 to 5 GB, so it needs a streaming parser in a Web Worker. Riskiest code in the project |
| C. Own iOS app | Native HealthKit app | Skip. Needs Apple developer account and review for one user |
| D. iOS Shortcuts | Shortcut posts data | Skip. Cannot read HRV, sleep stages or workouts reliably |

Verified: HAE sends JSON by POST with a `data` object holding `metrics` and `workouts` arrays, optional bearer header, daily or finer aggregation. Not verified: exact field names per metric. The format docs moved to `help.healthyapps.dev`, which this session's network could not reach. **Step 0 of the build is to capture one real POST and freeze the schema from it.**

The architecture review came from an Opus advisor; its points are folded in below.

## 2. Architecture (phase 1)

```
iPhone: HAE automation ──POST JSON + Bearer──▶ Vercel function /api/ingest ──▶ Neon Postgres
                                                                                   ▲
Browser (Vite + React dashboard, behind login) ──GET /api/summary (cookie auth)────┘
```

- **Front end:** Vite, React 19, TypeScript, Tailwind v4, shadcn/ui, lucide, date-fns, zustand. Same stack as Tracker kits.
- **Back end:** two Vercel functions, `/api/ingest` and `/api/summary`. No other routes.
- **Tables**
  - `raw_ingest(id, received_at, payload jsonb)`: keep every POST so parsing can be redone.
  - `daily_metric(local_date, metric, value, min, max, unit, tz_offset)`, primary key `(local_date, metric)`, upsert on every POST. HAE resends overlapping windows, so repeats are harmless.
  - `workout(start_ts, type, end_ts, local_date, duration_s, energy_kcal, distance_m, avg_hr)`, unique on `(start_ts, type)`.
  - Per sample heart rate only if intraday charts need it. Daily min/avg/max first.

### Data rules (these are where the numbers go wrong)
- **Day = the local date string as sent** (`2026-12-08 00:00:00 +0100`), with the offset stored. Never convert to UTC to find the day.
- **Sleep belongs to the wake-up date.** Use HAE's aggregated asleep, core, deep, REM, awake. Do not sum stage segments.
- **One unit per metric**, converted on the way in; reject unknown units.
- **HRV is SDNN** on Apple devices. Label it so; it is not comparable to Oura or Whoop.
- **Rollups:** sum steps and energy. Never average daily averages.

### Security
- Ingest: random 32+ byte bearer token, constant-time compare, zod validation, 4.5 MB body cap, never log bodies. Token and database URL scoped to **Production only** so previews cannot touch real data.
- Read side: whole app behind one password (httpOnly cookie). No public data route.
- Health data is special-category data under GDPR. Choose a database region near you, no analytics or session replay.

## 3. Screens

Design language: **Tracker kits** (graphite chrome, one vermilion accent, Geist and Geist Mono, floating cards), cleaned with the **unslop** rules.

Direction
- **Product:** a personal dashboard of your own Apple Health numbers.
- **Character:** calm, exact, a little warm.
- **World:** morning light and instruments; the dusk gradient is the one moment.
- **Moment:** "Sleep last night" card with the stage bar. Only one rich element per screen.
- **Signature:** a sync status dot with the time of last data, shown in the header.

| Screen | Contents |
|---|---|
| Overview | KPI tiles (steps, resting HR, HRV), sleep moment card, 30-day steps chart, heart rate today, workouts list, zones |
| Activity | Steps, active energy, distance, 7/30/90 day range |
| Heart | Resting HR trend, HRV trend, hourly range |
| Sleep | Duration and stages per night, bedtime consistency |
| Workouts | Table, detail dialog |
| Data sources | Sync status, last received, token rotate, import export.zip (phase 2) |
| Settings | Theme, language (English, Thai), units, goals |

Rules carried over: every tile says what it compares to; dates `yyyy/MM/dd`; counts `(n)`; accent used for "now" only (today's bar, peak); empty states are one muted line; Thai for every string.

**Mock:** `design/dashboard.html` (open in a browser), screenshots in `design/shots/`.

## 4. Build order
1. Capture a real HAE payload; freeze the schema and the unit table.
2. Scaffold Vite app with Tracker kits tokens; shell and Overview with a seeded fixture.
3. Neon tables, `/api/ingest`, `/api/summary`, password gate.
4. Wire HAE; check one week against the Health app by hand.
5. Remaining screens, Thai strings, dark mode checks, vitest for the rollup and timezone code.
6. "Last data received X h ago" banner, amber after 36 h.
7. Phase 2 only if wanted: in-browser `export.zip` import (zip.js stream, saxes, Dexie).

## 5. Risks
1. **Numbers disagree with the Health app** (double counting, UTC day bucketing, wrong sleep night). Mitigation: daily aggregates from HAE, local dates, the manual week check.
2. **Ingest silently stops** (iOS background limits, 413 payloads, token mismatch). Mitigation: stale banner, smaller batches.
3. **Data exposure** (open read route, preview deploys on the production database, logged bodies). Mitigation: section 2 security.

## Open decisions for you
- Is paying for HAE Premium acceptable, or do you want only the free `export.zip` upload (phase 2 first, no live sync)?
- Single user, or several people later? This changes auth and schema.
- Hosting: Vercel plus Neon as above?
