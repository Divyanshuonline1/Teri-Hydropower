import { useState } from 'react'
import { LayoutDashboard, Radio, Factory, TrendingUp, Bell, FileText, ChevronDown } from 'lucide-react'
import { navMenu } from '../data/dashboardData'

const ICONS = {
  'Dashboard': LayoutDashboard,
  'Sensors & Data': Radio,
  'Plant Operations': Factory,
  'Forecast': TrendingUp,
  'Alert & Notification': Bell,
  'Report': FileText,
}

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openIdx, setOpenIdx] = useState(null)
  const [active, setActive] = useState('Dashboard')

  return (
    <nav className="sticky top-16 z-30 bg-gradient-to-r from-[#16294a] to-[#1e3a5f] shadow-md">
      <div className="w-full px-4 sm:px-6">
        {/* mobile bar */}
        <div className="flex items-center justify-between py-2.5 lg:hidden">
          <span className="text-sm font-semibold text-white">Menu</span>
          <button onClick={() => setMobileOpen((v) => !v)} className="px-2 text-2xl text-white">{mobileOpen ? '✕' : '☰'}</button>
        </div>

        {/* desktop — full width, underline active */}
        <div className="hidden w-full items-center justify-between lg:flex">
          {navMenu.map((item, i) => {
            const Icon = ICONS[item.label]
            const isActive = active === item.label
            return (
              <div key={i} className="relative" onMouseEnter={() => setOpenIdx(i)} onMouseLeave={() => setOpenIdx(null)}>
                <button
                  onClick={() => setActive(item.label)}
                  className={`group relative flex items-center gap-2 px-4 py-3.5 text-sm font-semibold transition ${isActive ? 'text-white' : 'text-slate-300 hover:text-white'}`}
                >
                  {Icon && <Icon size={16} />} {item.label}
                  {item.children && <ChevronDown size={14} className={`transition ${openIdx === i ? 'rotate-180' : ''}`} />}
                  {/* underline indicator */}
                  <span className={`absolute bottom-0 left-3 right-3 h-[3px] rounded-full bg-gradient-to-r from-cyan-400 to-blue-400 transition-all duration-200 ${isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-60'}`} />
                </button>

                {item.children && openIdx === i && (
                  <div className="absolute left-0 top-full z-50 mt-0 min-w-[210px] overflow-hidden rounded-b-xl border border-white/10 bg-[#16294a] shadow-2xl">
                    {item.children.map((c, j) => (
                      <a key={j} href="#" className="block px-4 py-2.5 text-sm text-slate-200 transition hover:bg-blue-600 hover:text-white">{c}</a>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* mobile menu */}
        {mobileOpen && (
          <div className="space-y-1 pb-3 lg:hidden">
            {navMenu.map((item, i) => {
              const Icon = ICONS[item.label]
              const isActive = active === item.label
              return (
                <div key={i}>
                  <button
                    onClick={() => {
                      setActive(item.label)
                      item.children ? setOpenIdx(openIdx === i ? null : i) : setMobileOpen(false)
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2.5 text-sm font-semibold ${isActive ? 'bg-white/10 text-white' : 'text-slate-200 hover:bg-white/10'}`}
                  >
                    <span className="flex items-center gap-2">{Icon && <Icon size={16} />} {item.label}</span>
                    {item.children && <ChevronDown size={16} className={openIdx === i ? 'rotate-180 transition' : 'transition'} />}
                  </button>
                  {item.children && openIdx === i && (
                    <div className="ml-6 space-y-1">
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
      </div>
    </nav>
  )
}