import { useLocation, useNavigate } from 'react-router-dom'
import { useEffect } from 'react'
import {
  Leaf, ArrowLeft, Calendar, Thermometer, Droplets,
  FlaskConical, Activity, RefreshCw, CheckCircle2
} from 'lucide-react'

// ─── helpers ──────────────────────────────────────────────────────────────────
const avg = (arr, key) =>
  (arr.reduce((s, r) => s + r[key], 0) / arr.length).toFixed(2)

// ─── sub-components ───────────────────────────────────────────────────────────
function MetricCard({ icon: Icon, iconBg, label, value, unit, sub }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex items-start gap-4">
      <div className={`flex items-center justify-center w-12 h-12 rounded-xl shrink-0 ${iconBg}`}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      <div>
        <p className="text-xs font-medium text-slate-500 mb-0.5">{label}</p>
        <p className="text-3xl font-bold text-slate-900 leading-none">
          {value}
          <span className="text-base font-semibold text-slate-400 ml-1">{unit}</span>
        </p>
        {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
      </div>
    </div>
  )
}

function StatChip({ icon: Icon, color, label, value }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-4 py-3 flex items-center gap-3">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
        <Icon className="w-4 h-4 text-white" />
      </div>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-sm font-semibold text-slate-800">{value}</p>
      </div>
    </div>
  )
}

// ─── page ─────────────────────────────────────────────────────────────────────
export default function ResultsPage() {
  const location = useLocation()
  const navigate = useNavigate()

  // Guard: if accessed directly without state, redirect home
  useEffect(() => {
    if (!location.state?.result) navigate('/', { replace: true })
  }, [location.state, navigate])

  if (!location.state?.result) return null

  const { result, payload } = location.state
  const { predicted_growth_days, confidence } = result
  const obs = payload.observations

  // Averages for stat chips
  const avgTemp     = avg(obs, 'temperature')
  const avgHumidity = avg(obs, 'humidity')
  const avgTds      = avg(obs, 'tds')
  const avgPh       = avg(obs, 'ph')

  // Progress bar: typical lettuce range 20–60 days
  const RANGE_MIN = 20, RANGE_MAX = 60
  const pct = Math.min(100, Math.max(0,
    ((predicted_growth_days - RANGE_MIN) / (RANGE_MAX - RANGE_MIN)) * 100
  ))

  return (
    <div className="min-h-screen bg-slate-50">

      {/* ── Header ── */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition mr-1"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-brand-600">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1">
            <h1 className="text-lg font-semibold text-slate-900 leading-tight">HydroAI Analytics</h1>
            <p className="text-xs text-slate-500">Prediction Results</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">

        {/* ── Success banner ── */}
        <div className="rounded-2xl bg-gradient-to-r from-brand-600 to-brand-700 px-6 py-5 text-white shadow-md flex items-center gap-4">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-medium text-brand-100">Analysis complete</p>
            <p className="font-semibold">
              Based on {obs.length} observation{obs.length !== 1 ? 's' : ''} from {obs[0].date} to {obs[obs.length - 1].date}
            </p>
          </div>
        </div>

        {/* ── Primary metric cards ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <MetricCard
            icon={Calendar}
            iconBg="bg-brand-600"
            label="Predicted Growth Days"
            value={predicted_growth_days}
            unit="days"
            sub="from initial stage to full maturity"
          />
          <MetricCard
            icon={Activity}
            iconBg="bg-blue-500"
            label="Observations Analysed"
            value={obs.length}
            unit=""
            sub={`from ${obs[0].date} to ${obs[obs.length - 1].date}`}
          />
        </div>

        {/* ── Environmental averages ── */}
        <div>
          <h3 className="text-sm font-semibold text-slate-700 mb-3">Environmental Averages (from your input)</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatChip icon={Thermometer} color="bg-orange-400" label="Avg Temperature"  value={`${avgTemp} °C`} />
            <StatChip icon={Droplets}    color="bg-blue-400"   label="Avg Humidity"     value={`${avgHumidity} %`} />
            <StatChip icon={FlaskConical}color="bg-purple-500" label="Avg TDS"          value={`${avgTds} ppm`} />
            <StatChip icon={Activity}    color="bg-brand-600"  label="Avg pH Level"     value={avgPh} />
          </div>
        </div>

        {/* ── Prediction Outcome ── */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-5">
            <CheckCircle2 className="w-5 h-5 text-brand-600" />
            <h3 className="text-sm font-semibold text-slate-800">Prediction Outcome</h3>
          </div>

          {/* Big result display */}
          <div className="flex flex-col items-center py-6 mb-6 bg-brand-50 rounded-xl border border-brand-100">
            <p className="text-xs font-medium text-brand-600 uppercase tracking-widest mb-2">
              Estimated Days to Full Maturity
            </p>
            <p className="text-7xl font-bold text-brand-700 leading-none">
              {predicted_growth_days}
            </p>
            <p className="text-base text-brand-500 font-medium mt-2">days</p>
            {confidence != null && (
              <span className="mt-4 text-xs font-medium text-slate-500 bg-white border border-slate-200
                               px-3 py-1 rounded-full shadow-sm">
                Model confidence: {Math.round(confidence * 100)}%
              </span>
            )}
          </div>

          {/* Growth range bar */}
          <div>
            <div className="flex justify-between text-xs text-slate-400 mb-1.5">
              <span>Fast growth (20 days)</span>
              <span>Slow growth (60 days)</span>
            </div>
            <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-brand-400 to-brand-600 rounded-full transition-all duration-700"
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="mt-2 text-xs text-slate-400 text-center">
              Your prediction falls at{' '}
              <span className="font-semibold text-slate-600">{Math.round(pct)}%</span>{' '}
              of the typical lettuce growth range
            </p>
          </div>
        </div>

        {/* ── Actions ── */}
        <div className="flex justify-end pb-6">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2.5 px-6 py-3 rounded-xl border-2 border-brand-600
                       text-brand-600 font-semibold text-sm hover:bg-brand-50 transition active:scale-95"
          >
            <RefreshCw className="w-4 h-4" />
            New Prediction
          </button>
        </div>

      </main>
    </div>
  )
}
