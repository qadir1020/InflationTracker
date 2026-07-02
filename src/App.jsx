import { useState } from 'react'
import InflationWorldMap from '../inflation-world-map'
import InflationTracker from '../inflation-tracker'

const APPS = [
  { id: 'map',     label: '🗺️ World Map',     component: InflationWorldMap },
  { id: 'tracker', label: '📊 Country Cards', component: InflationTracker  },
]

export default function App() {
  const [active, setActive] = useState('map')
  const Current = APPS.find(a => a.id === active).component

  return (
    <div>
      {/* Nav bar */}
      <div className="flex gap-2 p-3 bg-gray-950 border-b border-gray-800">
        {APPS.map(a => (
          <button key={a.id} onClick={() => setActive(a.id)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-all ${
              active === a.id
                ? 'bg-blue-600 text-white'
                : 'bg-gray-800 text-gray-400 hover:bg-gray-700'
            }`}>
            {a.label}
          </button>
        ))}
      </div>
      <Current />
    </div>
  )
}
