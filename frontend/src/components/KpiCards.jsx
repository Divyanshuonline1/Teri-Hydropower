import { useEffect, useState } from 'react'
import { Waves, Droplets, Activity, Zap, BarChart3, AlertTriangle, Info, ArrowUp, X } from 'lucide-react'
import { kpiCards } from '../data/dashboardData'

// 🔵 icon map (React component — function/map allowed by policy)
const ICONS = { reservoir: Waves, inflow: Droplets, turbines: Activity, energy: Zap, energyExp: BarChart3, production: BarChart3, risk: AlertTriangle }
const DOT = ['#22c55e', '#f59e0b', '#ef4444', '#b91c1c']

// 🔵 count-up (runtime logic — function allowed)
function useCountUp(value, duration = 1100) {
  const target = parseFloat(String(value).replace(/,/g, ''))
  const [n, setN] = useState(0)
  useEffect(() => {
    if (isNaN(target)) return
    let raf, start
    const step = (t) => {
      if (!start) start = t
      const p = Math.min((t - start) / duration, 1)
      setN(Math.round(target * (1 - Math.pow(1 - p, 3))))
      if (p < 1) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, duration])
  if (isNaN(target)) return value
  return target >= 1000 ? n.toLocaleString() : n
}

function Card({ c, i }) {
  const Icon = ICONS[c.id] || Info
  const display = useCountUp(c.value)
  const [pl, setPl] = useState(0)
  const [showInfo, setShowInfo] = useState(false)
  const [showRanges, setShowRanges] = useState(false)

  useEffect(() => {
    const id = setTimeout(() => setPl(c.pointer), 150)
    return () => clearTimeout(id)
  }, [c.pointer])

  return (
    // ✅ Tailwind (layout) + 🟡 external CSS (.kpi-card, .kpi-{variant})
    <div
     className={`kpi-card kpi-${c.variant} relative overflow-hidden rounded-2xl p-3 text-white shadow-lg`}
      style={{ animationDelay: `${i * 80}ms` }}  /* dynamic delay — allowed inline */
    >
      <span className="kpi-orb1 pointer-events-none absolute -right-6 -top-8 h-24 w-24 rounded-full bg-white/12" />
      <span className="kpi-orb2 pointer-events-none absolute -bottom-10 -left-6 h-20 w-20 rounded-full bg-white/10" />

      <div className="relative flex items-center justify-between">
       <span className="grid h-8 w-8 place-items-center rounded-lg bg-white/20"><Icon size={17} /></span>
        <span className="flex items-center gap-1.5 text-xs">
          {c.badge ? (
            <span className="rounded-full bg-white/25 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide">{c.badge}</span>
          ) : c.trend ? (
            <span className="flex items-center gap-0.5 rounded-full bg-white/20 px-2 py-0.5 font-bold"><ArrowUp size={12} /> {c.trend}</span>
          ) : null}
          {c.info && (
            <button onClick={() => { setShowInfo((v) => !v); setShowRanges(false) }} className="grid h-5 w-5 place-items-center rounded-full bg-white/25 transition hover:bg-white/45"><Info size={13} /></button>
          )}
        </span>
      </div>

    <p className="relative mt-2 text-[11px] font-medium opacity-95">{c.label}</p>
      <p className="relative leading-none">
       <span className="text-[22px] font-extrabold tracking-tight">{display}</span>{' '}
        {c.unit && <span className="text-sm font-bold opacity-90">{c.unit}</span>}
      </p>
      <p className="relative mt-1 text-[11px] opacity-85">{c.sub}</p>

     <div className="relative mt-2.5 cursor-help" onMouseEnter={() => c.ranges && setShowRanges(true)} onMouseLeave={() => setShowRanges(false)}>
        {/* pointer: dynamic % — allowed inline */}
        <span className="absolute -top-2 z-10 -translate-x-1/2 transition-all duration-700 ease-out" style={{ left: `${pl}%` }}>
          <span className="block h-0 w-0 border-x-[5px] border-t-[7px] border-x-transparent border-t-white drop-shadow" />
        </span>
        {/* bar gradient → external CSS class */}
        <div className="kpi-bar-track h-2 w-full rounded-full" />
        <div className="mt-1 flex justify-between text-[9px] font-semibold uppercase tracking-wide opacity-90">
          {c.scale.map((s) => <span key={s}>{s}</span>)}
        </div>
      </div>

      {showInfo && c.info && (
        <div className="kpi-pop absolute inset-0 z-30 flex flex-col rounded-2xl bg-white p-3.5 text-slate-700 shadow-lg ring-1 ring-slate-200">
          <div className="flex items-start justify-between gap-2">
            <p className="flex items-center gap-1.5 text-[13px] font-bold text-slate-800"><Icon size={16} /> {c.label}</p>
            <button onClick={() => setShowInfo(false)} className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200"><X size={14} /></button>
          </div>
          <div className="mt-2 flex-1 overflow-y-auto pr-1 text-[11px] leading-relaxed text-slate-600">
            {c.info.body.map((p, k) => <p key={k} className="mb-1.5">{p}</p>)}
          </div>
          <p className="mt-1.5 rounded-md bg-slate-50 px-2 py-1 text-[10px] text-slate-500"><span className="font-semibold text-slate-700">Source:</span> {c.info.source}</p>
        </div>
      )}

      {showRanges && c.ranges && (
        <div className="kpi-pop pointer-events-none absolute inset-0 z-30 flex flex-col rounded-2xl bg-white p-3.5 text-slate-700 shadow-lg ring-1 ring-slate-200">
          <p className="text-[13px] font-bold text-slate-800">{c.ranges.title}</p>
          <div className="mt-2 flex-1 space-y-1.5">
            {c.ranges.rows.map(([k, v], idx) => (
              <div key={k} className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5 font-bold text-slate-700"><span className="h-2 w-2 rounded-full" style={{ background: DOT[idx] || '#94a3b8' }} />{k}</span>
                <span className="text-slate-500">{v}</span>
              </div>
            ))}
          </div>
          <p className="mt-1.5 border-t border-slate-100 pt-1.5 text-[10px] text-slate-500">{c.ranges.footer}</p>
        </div>
      )}
    </div>
  )
}

export default function KpiCards() {
  // ✅ fully responsive grid — Tailwind
  return (
       <div className="grid grid-cols-1 min-[400px]:grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-5">
      {kpiCards.map((c, i) => <Card key={c.id} c={c} i={i} />)}
    </div>
  )
}