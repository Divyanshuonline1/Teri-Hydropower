import { forecastSummary } from '../data/dashboardData'

const RISK = { Low: 'bg-green-100 text-green-700', Moderate: 'bg-amber-100 text-amber-700', High: 'bg-orange-100 text-orange-700' }

export default function ForecastSummary() {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="mb-3 text-sm font-bold">Forecast Summary</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-200 text-left text-[11px] uppercase text-slate-500">
              <th className="px-2 py-2">Period</th><th className="px-2 py-2">Volume</th><th className="px-2 py-2">Risk</th><th className="px-2 py-2">Energy</th>
            </tr>
          </thead>
          <tbody>
            {forecastSummary.map((r) => (
              <tr key={r.period} className="border-b border-slate-100 last:border-0">
                <td className="px-2 py-2 font-semibold">{r.period}</td>
                <td className="px-2 py-2">{r.volume}</td>
                <td className="px-2 py-2"><span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${RISK[r.risk]}`}>{r.risk}</span></td>
                <td className="px-2 py-2">{r.energy}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}