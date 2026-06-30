import { useState, useEffect } from 'react'
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts'
import { Droplets, Factory, ArrowLeft, Waves, CloudRain, Activity, Zap } from 'lucide-react'
import { apiGet } from '../services/api'
import { plantMetrics } from '../data/dashboardData'

const TIMES = ['24h', '48h', '72h']
const TYPES = ['Real-time', 'Forecast', 'Historical', 'Power Generation']

// Endpoint of each mode + whether it is currently enabled or not
const MODES = {
  forecast:   { label: 'Forecast',   endpoint: 'forecast',   enabled: true },
  realtime:   { label: 'Real-time',  endpoint: 'realtime',   enabled: false }, // API aaye to enabled: true
  historical: { label: 'Historical', endpoint: 'historical', enabled: false },
}

// ---- forecast response → rows (flexible) ----
function toRows(raw) {
  if (!raw) return []
  if (Array.isArray(raw)) return raw
  if (typeof raw === 'object') {
    const arrays = Object.entries(raw).filter(([, v]) => Array.isArray(v))
    if (arrays.length) {
      const len = Math.max(...arrays.map(([, v]) => v.length))
      return Array.from({ length: len }, (_, i) => Object.fromEntries(arrays.map(([k, v]) => [k, v[i]])))
    }
    return toRows(raw.data || raw.forecast || raw.result || raw.values || [])
  }
  return []
}
function pickKey(row, cands) {
  const keys = Object.keys(row || {})
  for (const c of cands) { const k = keys.find((k) => k.toLowerCase().includes(c)); if (k) return k }
  return null
}

// dam ke liye dummy (abhi)
function series(seed) {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) % 1000
  const base = 40 + (h % 60)
  return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((x, i) => ({ x, discharge: Math.round(base + 25 * Math.sin(i / 1.3)) }))
}

function metricStyle(value) {
  const v = String(value)
  if (v.includes('MW')) return { Icon: Zap, color: '#7c3aed' }
  if (v.includes('mm')) return { Icon: CloudRain, color: '#0891b2' }
  if (v.includes('m³')) return { Icon: Waves, color: '#2563eb' }
  return { Icon: Activity, color: '#16a34a' }
}
function StatTile({ label, value }) {
  const { Icon, color } = metricStyle(value)
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-3 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="grid h-7 w-7 place-items-center rounded-lg" style={{ background: `${color}1a`, color }}><Icon size={15} /></span>
        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      </div>
      <p className="mt-1.5 text-lg font-extrabold text-slate-800">{value}</p>
    </div>
  )
}

function MiniChart({ title, data, dataKey, color, unit, kind }) {
  const m = { top: 6, right: 8, left: -12, bottom: 0 }
  return (
    <div className="mt-4">
      <p className="mb-1 text-xs font-bold text-slate-700">{title}</p>
      <div className="h-[150px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          {kind === 'bar' ? (
            <BarChart data={data} margin={m}><CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" /><XAxis dataKey="x" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} /><Tooltip formatter={(v) => [`${v} ${unit}`, title]} /><Bar dataKey={dataKey} fill={color} radius={[3, 3, 0, 0]} /></BarChart>
          ) : kind === 'line' ? (
            <LineChart data={data} margin={m}><CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" /><XAxis dataKey="x" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} /><Tooltip formatter={(v) => [`${v} ${unit}`, title]} /><Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2.5} dot={{ r: 2 }} /></LineChart>
          ) : (
            <AreaChart data={data} margin={m}><defs><linearGradient id={`g-${dataKey}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity={0.25} /><stop offset="100%" stopColor={color} stopOpacity={0.02} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" /><XAxis dataKey="x" tick={{ fontSize: 10 }} /><YAxis tick={{ fontSize: 10 }} /><Tooltip formatter={(v) => [`${v} ${unit}`, title]} /><Area type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2.5} fill={`url(#g-${dataKey})`} /></AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default function PlantPanel({ selected, onBack }) {
  const [type, setType] = useState('Real-time')
  const [time, setTime] = useState('24h')
  const [fc, setFc] = useState([])
  const [loading, setLoading] = useState(false)
  const [mode, setMode] = useState('forecast')   // ✅ Now inside the component

  const isSub = selected?.type === 'subbasin'
  const props = selected?.props || {}
  const rawName = props.Name ?? props.name ?? props.subbasin ?? props.SUBBASIN ?? props.NAME ?? props.id ?? Object.values(props).find((v) => v != null) ?? 'sb1'
  const name = String(rawName).toLowerCase()   // forecast lowercase: sb1, sb2...

  // 🔌 subbasin data API (mode ke hisaab se)
  useEffect(() => {
    if (!isSub) return
    const m = MODES[mode]
    if (!m.enabled) { setFc([]); return }
    let active = true                       // 👈 race guard
    setLoading(true); setFc([])
    apiGet(`${m.endpoint}/${encodeURIComponent(name)}`)
      .then((raw) => { if (active) { console.log('🔎', mode, name, raw); setFc(toRows(raw)) } })
      .catch((e) => { if (active) console.error(`${mode} fail:`, e) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }         // 👈 purana fetch cancel
   }, [isSub, name, mode])

  // ===== STATION (Available Stations → View More) =====
  const [stData, setStData] = useState([])
  const [stLoading, setStLoading] = useState(false)
  const [stTab, setStTab] = useState('Historical')

  const isStation = selected?.type === 'station'
  const sp = selected?.props || {}
  const stId = sp.station_id ?? sp.id
  const isRain = String(sp.station_type || '').toUpperCase() === 'RN'
  const stEndpoint = isRain ? 'rainfall' : 'water_level'   // RN→rainfall, RV→water_level

  useEffect(() => {
    if (!isStation) return
    if (stTab !== 'Historical') { setStData([]); return }   // Right now, there is only an API for historical data.
    let active = true
    setStLoading(true); setStData([])
    apiGet(`${stEndpoint}/${stId}`)
      .then((raw) => { if (active) { console.log('🔎 station', stEndpoint, stId, raw); setStData(toRows(raw)) } })
      .catch((e) => { if (active) console.error('station fail:', e) })
      .finally(() => { if (active) setStLoading(false) })
    return () => { active = false }
  }, [isStation, stEndpoint, stId, stTab])

  // ===== STATION view (RN = rainfall, RV = water level) =====
  if (isStation) {
    const r0 = stData[0] || {}
    const xKey = pickKey(r0, ['date', 'time', 'timestamp', 'day'])
    const vKey = pickKey(r0, isRain ? ['rainfall', 'rain', 'precip', 'value', 'rf'] : ['water_level', 'level', 'water', 'stage', 'value', 'wl'])
    const chartData = stData.map((r, i) => ({ x: xKey ? r[xKey] : i + 1, val: vKey ? Number(r[vKey]) : null }))
    const unit = isRain ? 'mm' : 'm'
    const vTitle = isRain ? 'Rainfall (mm)' : 'Water Level (m)'
    const entries = Object.entries(sp).filter(([k]) => k !== '__id')
    const ST_TABS = ['Real-time', 'Forecast', 'Historical']
    const enabled = { 'Real-time': false, 'Forecast': false, 'Historical': true }

    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-2 bg-[#1e3a5f] p-4 text-white">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/20">{isRain ? <CloudRain size={18} /> : <Waves size={18} />}</span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-blue-200">{isRain ? 'Rain Gauge · RN' : 'Water Level · RV'}</p>
              <h3 className="text-base font-extrabold leading-tight">{sp.station_name || sp.station || 'Station'}</h3>
            </div>
          </div>
          <button onClick={onBack} className="flex items-center gap-1 rounded-lg bg-white/20 px-2.5 py-1 text-xs font-medium hover:bg-white/30"><ArrowLeft size={13} /> Back</button>
        </div>

        <div className="p-4">
                    {/* station attributes — clean key/value list */}
          <div className="overflow-hidden rounded-xl border border-slate-200">
            {entries.map(([k, v], i) => (
              <div
                key={k}
                className={`flex items-center justify-between gap-4 px-3.5 py-2.5 ${i % 2 ? 'bg-white' : 'bg-slate-50/60'} ${i < entries.length - 1 ? 'border-b border-slate-100' : ''}`}
              >
                <span className="shrink-0 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                  {k.replace(/_/g, ' ')}
                </span>
                <span className="text-right text-sm font-bold text-[#1e3a5f]">{String(v)}</span>
              </div>
            ))}
          </div>

          {/* Real-time / Forecast / Historical tabs */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {ST_TABS.map((t) => (
              <button key={t} disabled={!enabled[t]} onClick={() => enabled[t] && setStTab(t)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${stTab === t ? 'bg-[#1e3a5f] text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'} ${!enabled[t] ? 'cursor-not-allowed opacity-40' : ''}`}>
                {t}{!enabled[t] && ' (soon)'}
              </button>
            ))}
          </div>

          {/* graph */}
          {stLoading ? (
            <p className="mt-6 text-center text-sm text-slate-400">Loading {stTab}…</p>
          ) : chartData.length && vKey ? (
            <MiniChart title={vTitle} data={chartData} dataKey="val" color={isRain ? '#0891b2' : '#1e3a5f'} unit={unit} kind={isRain ? 'bar' : 'area'} />
          ) : chartData.length ? (
            <pre className="mt-3 max-h-40 overflow-auto rounded bg-slate-50 p-2 text-[10px] text-slate-600">{JSON.stringify(stData[0], null, 2)}</pre>
          ) : (
            <p className="mt-6 text-center text-sm text-slate-400">No data</p>
          )}
        </div>
      </div>
    )
  }

  // ===== SUBBASIN view =====
  if (isSub) {
    const entries = Object.entries(props).filter(([k]) => k !== '__id')
    const r0 = fc[0] || {}
    const xKey = pickKey(r0, ['date', 'day', 'time'])
    const dKey = pickKey(r0, ['discharge', 'inflow', 'flow'])
    const rKey = pickKey(r0, ['rain', 'precip'])
    const tKey = pickKey(r0, ['temp'])
    const data = fc.map((r, i) => ({ x: xKey ? r[xKey] : i + 1, discharge: dKey ? Number(r[dKey]) : null, rainfall: rKey ? Number(r[rKey]) : null, temp: tKey ? Number(r[tKey]) : null }))

    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between gap-2 bg-[#1e3a5f] p-4 text-white">
          <div className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/20"><Droplets size={18} /></span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-amber-100">Subbasin · {MODES[mode].label}</p>
              <h3 className="text-base font-extrabold leading-tight">{String(name).toUpperCase()}</h3>
            </div>
          </div>
          <button onClick={onBack} className="flex items-center gap-1 rounded-lg bg-white/20 px-2.5 py-1 text-xs font-medium hover:bg-white/30"><ArrowLeft size={13} /> Dam</button>
        </div>

        <div className="p-4">
          {/* attributes */}
          <div className="flex flex-wrap gap-2">
            {entries.map(([k, v]) => (
              <div key={k} className="min-w-[88px] flex-1 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2 text-center">
                <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{k}</p>
                <p className="text-sm font-extrabold text-slate-800">{String(v)}</p>
              </div>
            ))}
          </div>

          {/* mode tabs */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            {Object.entries(MODES).map(([key, m]) => (
              <button
                key={key}
                disabled={!m.enabled}
                onClick={() => m.enabled && setMode(key)}
                className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                  mode === key ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                } ${!m.enabled ? 'cursor-not-allowed opacity-40' : ''}`}
              >
                {m.label}{!m.enabled && ' (soon)'}
              </button>
            ))}
          </div>

          {/* charts */}
          {loading ? (
            <p className="mt-6 text-center text-sm text-slate-400">Loading {MODES[mode].label}…</p>
          ) : data.length ? (
            <>
              {dKey && <MiniChart title="Discharge (m³/s)" data={data} dataKey="discharge" color="#2563eb" unit="m³/s" kind="area" />}
              {rKey && <MiniChart title="Rainfall (mm)" data={data} dataKey="rainfall" color="#0891b2" unit="mm" kind="bar" />}
              {tKey && <MiniChart title="Temperature (°C)" data={data} dataKey="temp" color="#f97316" unit="°C" kind="line" />}
              {!dKey && !rKey && !tKey && (
                <pre className="mt-3 max-h-40 overflow-auto rounded bg-slate-50 p-2 text-[10px] text-slate-600">{JSON.stringify(fc[0], null, 2)}</pre>
              )}
            </>
          ) : (
            <p className="mt-6 text-center text-sm text-slate-400">No data</p>
          )}
        </div>
      </div>
    )
  }

  // ===== DAM view ( dummy) =====
  const damData = series('Chukha Dam')
  const tab = (a) => `rounded-lg px-2.5 py-1 text-xs font-medium transition ${a ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 p-4 text-white">
        <div className="flex items-center gap-2.5"><span className="grid h-9 w-9 place-items-center rounded-xl bg-white/20"><Factory size={18} /></span><h3 className="text-base font-extrabold leading-tight">Chukha Hydro Power Plant</h3></div>
        <div className="flex gap-1 rounded-lg bg-white/20 p-0.5">{TIMES.map((t) => <button key={t} onClick={() => setTime(t)} className={`rounded-md px-2.5 py-1 text-xs font-medium ${time === t ? 'bg-white text-blue-600' : 'text-white/90'}`}>{t}</button>)}</div>
      </div>
      <div className="p-4">
        <div className="flex flex-wrap gap-1.5">{TYPES.map((t) => <button key={t} onClick={() => setType(t)} className={tab(type === t)}>{t}</button>)}</div>
        <div className="mt-3 grid grid-cols-2 gap-2.5">{plantMetrics[type].map(([k, v]) => <StatTile key={k} label={k} value={v} />)}</div>
        <MiniChart title="Discharge (m³/s)" data={damData} dataKey="discharge" color="#2563eb" unit="m³/s" kind="area" />
      </div>
    </div>
  )
}