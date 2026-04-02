import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Leaf, Plus, Trash2, FlaskConical, AlertCircle, X } from 'lucide-react'
import { predictGrowth } from '../api/predict'

// ─── helpers ──────────────────────────────────────────────────────────────────
let _id = 0
const newRow = () => ({
  _id: ++_id,
  date: '',
  temperature: '',
  humidity: '',
  tds: '',
  ph: '',
})

const SAMPLE_ROWS = [
  { _id: ++_id, date: '2024-03-01', temperature: '22.4', humidity: '64.5', tds: '820', ph: '6.2' },
  { _id: ++_id, date: '2024-03-08', temperature: '23.1', humidity: '66.0', tds: '845', ph: '6.1' },
  { _id: ++_id, date: '2024-03-15', temperature: '22.8', humidity: '65.3', tds: '860', ph: '6.3' },
]

// ─── column config ────────────────────────────────────────────────────────────
const COLS = [
  { key: 'date',        label: 'Date',         type: 'date',   placeholder: '',      unit: '',    min: undefined, step: undefined },
  { key: 'temperature', label: 'Temp (°C)',     type: 'number', placeholder: '22.5',  unit: '°C',  min: -10,       step: 0.1 },
  { key: 'humidity',    label: 'Humidity (%)',  type: 'number', placeholder: '65.0',  unit: '%',   min: 0,         step: 0.1 },
  { key: 'tds',         label: 'TDS (ppm)',     type: 'number', placeholder: '840',   unit: 'ppm', min: 0,         step: 1   },
  { key: 'ph',          label: 'pH Level',      type: 'number', placeholder: '6.2',   unit: '',    min: 0,         step: 0.01},
]

// ─── component ────────────────────────────────────────────────────────────────
export default function InputPage() {
  const navigate = useNavigate()
  const [rows, setRows]         = useState(SAMPLE_ROWS)
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')

  // ── row operations ──────────────────────────────────────────────────────────
  const addRow = () => setRows(r => [...r, newRow()])

  const removeRow = (id) => setRows(r => r.filter(x => x._id !== id))

  const updateCell = (id, key, value) =>
    setRows(r => r.map(x => x._id === id ? { ...x, [key]: value } : x))

  // ── submit ──────────────────────────────────────────────────────────────────
  const handlePredict = async () => {
    setError('')

    // validation
    if (rows.length === 0) return setError('Add at least one observation row.')
    const incomplete = rows.some(r => COLS.some(c => String(r[c.key]).trim() === ''))
    if (incomplete) return setError('Please fill in all fields for every row.')

    const payload = {
      observations: rows.map(r => ({
        date:        r.date,
        temperature: parseFloat(r.temperature),
        humidity:    parseFloat(r.humidity),
        tds:         parseFloat(r.tds),
        ph:          parseFloat(r.ph),
      })),
    }

    try {
      setLoading(true)
      const result = await predictGrowth(payload)
      navigate('/results', { state: { result, payload } })
    } catch (e) {
      setError(e.message || 'Prediction failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // ── render ──────────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50">

      {/* ── Header ── */}
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center gap-3">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-brand-600">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-slate-900 leading-tight">HydroAI Analytics</h1>
            <p className="text-xs text-slate-500">Lettuce Growth Prediction Platform</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">

        {/* ── Hero banner ── */}
        <div className="rounded-2xl bg-gradient-to-r from-brand-600 to-brand-700 p-6 text-white shadow-md">
          <p className="text-sm font-medium text-brand-100 mb-1">Feature 1 — Growth Prediction</p>
          <h2 className="text-2xl font-bold mb-2">Predict Days to Maturity</h2>
          <p className="text-brand-100 text-sm max-w-xl">
            Enter your lettuce plant's environmental observations over time. Our AI model will analyse
            temperature, humidity, TDS, and pH trends to estimate the number of days until full maturity.
          </p>
        </div>

        {/* ── Observations table ── */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-slate-800">Environmental Observations</h3>
              <p className="text-xs text-slate-400 mt-0.5">One row per measurement period</p>
            </div>
            <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
              {rows.length} {rows.length === 1 ? 'row' : 'rows'}
            </span>
          </div>

          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 w-10">#</th>
                  {COLS.map(c => (
                    <th key={c.key} className="text-left px-4 py-3 text-xs font-semibold text-slate-500 whitespace-nowrap">
                      {c.label}
                    </th>
                  ))}
                  <th className="w-10" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {rows.map((row, idx) => (
                  <tr key={row._id} className="group hover:bg-slate-50 transition-colors">
                    <td className="px-4 py-2.5 text-slate-400 text-xs font-mono">{idx + 1}</td>
                    {COLS.map(c => (
                      <td key={c.key} className="px-2 py-2">
                        <input
                          type={c.type}
                          value={row[c.key]}
                          min={c.min}
                          step={c.step}
                          placeholder={c.placeholder}
                          onChange={e => updateCell(row._id, c.key, e.target.value)}
                          className="w-full px-3 py-1.5 rounded-lg border border-slate-200 bg-white
                                     text-slate-900 placeholder-slate-300 text-sm
                                     focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent
                                     transition min-w-[100px]"
                        />
                      </td>
                    ))}
                    <td className="px-2 py-2">
                      <button
                        onClick={() => removeRow(row._id)}
                        className="p-1.5 rounded-lg text-slate-300 hover:text-red-400 hover:bg-red-50
                                   opacity-0 group-hover:opacity-100 transition"
                        title="Remove row"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="px-6 py-4 border-t border-slate-100">
            <button
              onClick={addRow}
              className="flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700
                         px-3 py-1.5 rounded-lg hover:bg-brand-50 transition"
            >
              <Plus className="w-4 h-4" />
              Add Observation
            </button>
          </div>
        </div>

        {/* ── Error toast ── */}
        {error && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-500" />
            <span className="flex-1">{error}</span>
            <button onClick={() => setError('')} className="text-red-400 hover:text-red-600">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ── Submit ── */}
        <div className="flex justify-end">
          <button
            onClick={handlePredict}
            disabled={loading}
            className="flex items-center gap-2.5 px-7 py-3 rounded-xl bg-brand-600 hover:bg-brand-700
                       text-white font-semibold text-sm shadow-md shadow-brand-600/25
                       disabled:opacity-60 disabled:cursor-not-allowed
                       transition-all active:scale-95"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Analysing...
              </>
            ) : (
              <>
                <FlaskConical className="w-4 h-4" />
                Predict Growth Days
              </>
            )}
          </button>
        </div>

      </main>
    </div>
  )
}
