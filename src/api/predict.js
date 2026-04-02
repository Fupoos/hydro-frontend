// ─── Backend connection ───────────────────────────────────────────────────────
// Change this URL once the backend is ready.
const BASE_URL = 'http://localhost:8000'

// Set to true to always use mock data during development.
const USE_MOCK = true

// ─── Mock response (remove / disable once backend is live) ────────────────────
function mockPredict(payload) {
  return new Promise((resolve) => {
    setTimeout(() => {
      // Simple deterministic mock: base 30 days, adjusted by avg pH and temp
      const obs = payload.observations
      const avgTemp = obs.reduce((s, r) => s + r.temperature, 0) / obs.length
      const avgPh   = obs.reduce((s, r) => s + r.ph, 0) / obs.length
      const days = Math.round(30 + (7 - avgPh) * 4 + (25 - avgTemp) * 0.8)
      resolve({
        predicted_growth_days: Math.max(20, Math.min(60, days)),
        confidence: parseFloat((0.78 + Math.random() * 0.15).toFixed(2)),
      })
    }, 1400)
  })
}

// ─── Public API ───────────────────────────────────────────────────────────────
/**
 * @param {{ plant_id: string, observations: Array }} payload
 * @returns {Promise<{ predicted_growth_days: number, confidence: number }>}
 */
export async function predictGrowth(payload) {
  if (USE_MOCK) return mockPredict(payload)

  const res = await fetch(`${BASE_URL}/api/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })

  if (!res.ok) {
    const text = await res.text()
    throw new Error(`Server error ${res.status}: ${text}`)
  }

  return res.json()
}
