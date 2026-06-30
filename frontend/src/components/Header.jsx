import { useState } from 'react'
import {
  Zap, LayoutDashboard, Radio, Factory, TrendingUp, Bell, FileText,
  ChevronDown, User, Menu, X,
} from 'lucide-react'
import { navMenu } from '../data/dashboardData'

// nav label → icon
const ICONS = {
  'Dashboard': LayoutDashboard,
  'Sensors & Data': Radio,
  'Plant Operations': Factory,
  'Forecast': TrendingUp,
  'Alert & Notification': Bell,
  'Report': FileText,
}

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)  // hamburger menu (mobile/tablet)
  const [openIdx, setOpenIdx] = useState(null)          // desktop dropdown open index
  const [openMobIdx, setOpenMobIdx] = useState(null)    // mobile accordion open index
  const [active, setActive] = useState('Dashboard')

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-[#16294a] to-[#1e3a5f] text-white shadow-lg">
      <div className="flex h-14 items-center gap-2 px-3 sm:h-16 sm:gap-3 sm:px-5">

        {/* ===== Logo + title (left) — shrink-able + truncate ===== */}
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-500 shadow-md sm:h-10 sm:w-10">
            <Zap size={20} />
          </div>
          <div className="min-w-0 leading-tight">
            <h1 className="truncate text-[13px] font-extrabold sm:text-[15px]">Hydro Power Forecasting System</h1>
            <p className="truncate text-[10px] text-slate-300">Chhukha Hydropower Plant, Bhutan</p>
          </div>
        </div>

        {/* ===== Desktop nav (center) — xl+ ===== */}
        <nav className="ml-4 hidden flex-1 items-center justify-center gap-0.5 xl:flex">
          {navMenu.map((item, i) => {
            const Icon = ICONS[item.label]
            const isActive = active === item.label
            return (
              <div key={i} className="relative" onMouseEnter={() => setOpenIdx(i)} onMouseLeave={() => setOpenIdx(null)}>
                <button
                  onClick={() => setActive(item.label)}
                  className={`group relative flex items-center gap-1.5 whitespace-nowrap px-3 py-3 text-[13px] font-semibold transition ${isActive ? 'text-white' : 'text-slate-300 hover:text-white'}`}
                >
                  {Icon && <Icon size={15} className="shrink-0" />}
                  <span>{item.label}</span>
                  {item.children && <ChevronDown size={13} className={`shrink-0 transition ${openIdx === i ? 'rotate-180' : ''}`} />}
                  {/* active underline */}
                  <span className={`absolute bottom-0 left-3 right-3 h-[3px] rounded-full bg-gradient-to-r from-cyan-400 to-blue-400 transition-all duration-200 ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-50'}`} />
                </button>

                {item.children && openIdx === i && (
                  <div className="absolute left-0 top-full z-50 min-w-[210px] overflow-hidden rounded-b-xl border border-white/10 bg-[#16294a] shadow-2xl">
                    {item.children.map((c, j) => (
                      <a key={j} href="#" className="block px-4 py-2.5 text-sm text-slate-200 transition hover:bg-blue-600 hover:text-white">{c}</a>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </nav>

        {/* ===== Right cluster — hamesha visible ===== */}
        <div className="ml-auto flex shrink-0 items-center gap-2 sm:gap-3">
          {/* bell */}
          <button className="relative grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/10 text-slate-100 transition hover:bg-white/20">
            <Bell size={17} />
            <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-[#1e3a5f]" />
          </button>

          {/* profile */}
          <div className="flex shrink-0 cursor-pointer items-center gap-2 rounded-lg p-1 transition hover:bg-white/10">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-orange-400 to-rose-500"><User size={17} /></span>
            <div className="hidden flex-col leading-tight md:flex">
              <b className="text-[13px]">Profile</b>
              <span className="text-[11px] text-slate-300">Plant Operator</span>
            </div>
            <ChevronDown size={15} className="hidden text-slate-300 md:block" />
          </div>

          {/* hamburger — below xl */}
          <button onClick={() => setMobileOpen((v) => !v)} className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-white/10 text-white xl:hidden">
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* ===== Mobile / tablet dropdown menu (below xl) ===== */}
      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#16294a] px-3 pb-3 pt-2 xl:hidden">
          {navMenu.map((item, i) => {
            const Icon = ICONS[item.label]
            const isActive = active === item.label
            return (
              <div key={i}>
                <button
                  onClick={() => {
                    setActive(item.label)
                    item.children ? setOpenMobIdx(openMobIdx === i ? null : i) : setMobileOpen(false)
                  }}
                  className={`mt-1 flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold ${isActive ? 'bg-white/10 text-white' : 'text-slate-200 hover:bg-white/10'}`}
                >
                  <span className="flex items-center gap-2">{Icon && <Icon size={16} />} {item.label}</span>
                  {item.children && <ChevronDown size={16} className={openMobIdx === i ? 'rotate-180 transition' : 'transition'} />}
                </button>
                {item.children && openMobIdx === i && (
                  <div className="ml-7 mt-1 space-y-1">
                    {item.children.map((c, j) => (
                      <a key={j} href="#" className="block rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/10">{c}</a>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </header>
  )
}