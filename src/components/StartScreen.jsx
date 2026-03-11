import { useState } from 'react'

const PIN_COLORS = ['#f59e0b', '#3b82f6', '#ec4899', '#10b981']

export default function StartScreen({ onStart }) {
  const [kategorie, setKategorie] = useState('laender')
  const [schwierigkeit, setSchwierigkeit] = useState('einfach')
  const [anzahlSpieler, setAnzahlSpieler] = useState(1)
  const [namen, setNamen] = useState(['', '', '', ''])
  const [totalRunden, setTotalRunden] = useState(10)

  function handleNamenChange(i, val) {
    setNamen(prev => prev.map((n, idx) => idx === i ? val : n))
  }

  function handleStart() {
    const spieler = Array.from({ length: anzahlSpieler }, (_, i) => ({
      name: namen[i].trim() || `Spieler ${i + 1}`,
      score: 0,
      color: PIN_COLORS[i],
    }))
    onStart({ kategorie, schwierigkeit, spieler, totalRunden })
  }

  return (
    <div className="flex flex-col items-center justify-center h-full px-6 gap-5 bg-slate-900 overflow-y-auto py-6">
      <div className="text-center">
        <div className="text-5xl mb-2">🌍</div>
        <h1 className="text-3xl font-bold text-white">City Pins</h1>
        <p className="text-slate-400 text-sm mt-1">Weißt du, wo es liegt?</p>
      </div>

      {/* Kategorie */}
      <div className="w-full max-w-sm">
        <p className="text-slate-300 text-sm mb-2 font-medium">Was möchtest du üben?</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'laender',      label: '🗺️ Länder' },
            { id: 'hauptstaedte', label: '🏛️ Hauptstädte' },
          ].map(k => (
            <button key={k.id} onClick={() => setKategorie(k.id)}
              className={`py-3 rounded-xl font-semibold text-sm transition-all ${
                kategorie === k.id ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300'
              }`}>
              {k.label}
            </button>
          ))}
        </div>
      </div>

      {/* Schwierigkeit */}
      <div className="w-full max-w-sm">
        <p className="text-slate-300 text-sm mb-2 font-medium">Schwierigkeit</p>
        <div className="grid grid-cols-2 gap-2">
          {[
            { id: 'einfach',     label: '⭐ Einfach' },
            { id: 'mittel',      label: '⭐⭐ Mittel' },
            { id: 'schwer',      label: '⭐⭐⭐ Schwer' },
            { id: 'aufsteigend', label: '📈 Aufsteigend' },
          ].map(s => (
            <button key={s.id} onClick={() => setSchwierigkeit(s.id)}
              className={`py-3 rounded-xl font-semibold text-sm transition-all ${
                schwierigkeit === s.id ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300'
              }`}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Runden */}
      <div className="w-full max-w-sm">
        <p className="text-slate-300 text-sm mb-2 font-medium">Wie viele Runden?</p>
        <div className="flex gap-2">
          {[3, 5, 10, 15, 20].map(n => (
            <button key={n} onClick={() => setTotalRunden(n)}
              className={`flex-1 py-2 rounded-xl font-bold text-sm transition-all ${
                totalRunden === n ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300'
              }`}>
              {n}
            </button>
          ))}
        </div>
      </div>

      {/* Spieler */}
      <div className="w-full max-w-sm">
        <p className="text-slate-300 text-sm mb-2 font-medium">Wie viele Spieler?</p>
        <div className="flex gap-2 mb-3">
          {[1, 2, 3, 4].map(n => (
            <button key={n} onClick={() => setAnzahlSpieler(n)}
              className={`flex-1 py-2 rounded-xl font-bold transition-all ${
                anzahlSpieler === n ? 'bg-blue-600 text-white' : 'bg-slate-700 text-slate-300'
              }`}>
              {n}
            </button>
          ))}
        </div>
        {anzahlSpieler > 1 && (
          <div className="flex flex-col gap-2">
            {Array.from({ length: anzahlSpieler }, (_, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-lg" style={{ color: PIN_COLORS[i] }}>●</span>
                <input
                  type="text"
                  placeholder={`Spieler ${i + 1}`}
                  value={namen[i]}
                  onChange={e => handleNamenChange(i, e.target.value)}
                  className="flex-1 bg-slate-700 text-white rounded-lg px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-blue-500"
                  maxLength={20}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <button onClick={handleStart}
        className="w-full max-w-sm py-4 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-bold text-lg rounded-2xl transition-all">
        Spielen 🚀
      </button>
    </div>
  )
}
