import { useState } from 'react'
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts'
import { weekForecast } from '../data/dashboardData'

export default function ForecastChart() {
  const [tab, setTab] = useState('inflow')
  const Btn = ({ id, label }) => (
    <button onClick={() => setTab(id)} className={`rounded-lg px-3 py-1 text-xs ${tab === id ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'}`}>{label}</button>
  )
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold">7-Day Inflow &amp; Generation Forecast</h3>
        <div className="flex gap-1.5"><Btn id="inflow" label="Inflow" /><Btn id="generation" label="Generation" /><Btn id="compare" label="Compare" /></div>
      </div>
      <div className="mt-3 h-[260px] w-full sm:h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={weekForecast} margin={{ top: 10, right: 10, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" />
            <XAxis dataKey="day" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip /><Legend />
            {(tab === 'inflow' || tab === 'compare') && <Line type="monotone" dataKey="inflow" name="Inflow (m³/s)" stroke="#1976ff" strokeWidth={3} />}
            {(tab === 'generation' || tab === 'compare') && <Line type="monotone" dataKey="generation" name="Generation (MW)" stroke="#16a34a" strokeWidth={3} />}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}