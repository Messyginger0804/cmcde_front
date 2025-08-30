'use client'

import { useEffect, useState } from 'react'
import { showErrorSwal } from '@/utils/alertHandlers'

export default function Database() {
  const [sections, setSections] = useState([])
  const [damages, setDamages] = useState([])
  const [levels, setLevels] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [s, d, l] = await Promise.all([
          fetch('/api/truck-data/sections'),
          fetch('/api/truck-data/damage-types'),
          fetch('/api/truck-data/severity-levels'),
        ])
        const [js, jd, jl] = await Promise.all([s.json(), d.json(), l.json()])
        setSections(js)
        setDamages(jd)
        setLevels(jl)
      } catch (e) {
        showErrorSwal('Error', e.message || 'Failed to load database info')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <div className="p-6 text-white max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Vehicle Database Reference</h1>
      {loading ? (
        <div>Loading...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <h2 className="text-xl font-semibold mb-2">Sections</h2>
            <ul className="space-y-1 text-gray-200">
              {sections.map((s) => (
                <li key={s.id || s.name}>
                  <span className="font-medium">{s.name}</span>
                  {Array.isArray(s.vehicleParts) && s.vehicleParts.length > 0 && (
                    <ul className="ml-4 list-disc text-sm text-gray-300">
                      {s.vehicleParts.map((p) => (
                        <li key={p.id || p.name}>{p.name}</li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-2">Damage Types</h2>
            <ul className="space-y-1 text-gray-200">
              {damages.map((d) => (
                <li key={d.id || d.name}>{d.name}</li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-xl font-semibold mb-2">Severity Levels</h2>
            <ul className="space-y-1 text-gray-200">
              {levels.map((l) => (
                <li key={l.id || l.name}>{l.name}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}

