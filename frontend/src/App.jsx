import { useState } from 'react'

import Header from './components/Header.jsx'
// import Navbar from './components/Navbar.jsx'
import KpiCards from './components/KpiCards.jsx'
import CatchmentMap from './components/CatchmentMap.jsx'
import PlantPanel from './components/PlantPanel.jsx'
import ForecastChart from './components/ForecastChart.jsx'
import ForecastSummary from './components/ForecastSummary.jsx'

// section header — accent bar + title + optional right content
function SectionHeader({ title, subtitle, color = 'bg-[#1e3a5f]', right }) {
  return (
    <div className="mb-4 mt-8 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3">
        <span className={`h-8 w-1.5 rounded-full ${color}`} />
        <div>
          <h2 className="text-base sm:text-lg font-bold text-slate-800">{title}</h2>
          <p className="text-xs text-slate-500">{subtitle}</p>
        </div>
      </div>
      {right}
    </div>
  )
}

export default function App() {
  const [selected, setSelected] = useState(null)
  const [view, setView] = useState('Observed')   // Observed | Simulated

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f6f8fb]">
      <Header />
      {/* <Navbar /> */}

      <main className="mx-auto max-w-[1500px] px-3 pb-12 sm:px-4">
        {/* KPI cards */}
        <div className="mt-6">
          <KpiCards />
        </div>

        {/* Reservoir Visualization + Observed/Simulated tabs */}
              <div className="mb-4 mt-8 flex flex-col items-start gap-3">
          <div className="flex items-center gap-3">
            <span className="h-8 w-1.5 rounded-full bg-[#1e3a5f]" />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-slate-800">Reservoir Visualization</h2>
              <p className="text-xs text-slate-500">Catchment &amp; Data Map</p>
            </div>
          </div>
          {/* tabs — left side (title ke baad) */}
          <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
            {['Observed', 'Simulated'].map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`rounded-md px-4 py-1.5 text-sm font-semibold transition ${
                  view === v ? 'bg-[#1e3a5f] text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
            <CatchmentMap onSelect={setSelected} selected={selected} view={view} />
          </div>
          <div className="lg:col-span-1">
            <PlantPanel selected={selected} onBack={() => setSelected(null)} view={view} />
          </div>
        </div>

        {/* Prediction & Forecast */}
        <SectionHeader title="Prediction & Forecast" subtitle="7-day inflow & generation outlook" color="bg-[#3a6ea5]" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="lg:col-span-2"><ForecastChart /></div>
          <div className="lg:col-span-1"><ForecastSummary /></div>
        </div>
      </main>
    </div>
  )
}