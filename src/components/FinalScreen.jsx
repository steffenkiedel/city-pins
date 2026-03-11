export default function FinalScreen({ settings, onRestart }) {
  const { spieler } = settings
  const sorted = [...spieler].sort((a, b) => b.score - a.score)
  const medals = ['🥇', '🥈', '🥉']

  return (
    <div className="flex flex-col items-center justify-center h-full bg-slate-900 px-6 gap-6">
      <div className="text-center">
        <div className="text-5xl mb-2">🏆</div>
        <h2 className="text-2xl font-bold text-white">Spiel beendet!</h2>
        <p className="text-slate-400 text-sm mt-1">Hier ist das Ergebnis:</p>
      </div>

      <div className="w-full max-w-sm flex flex-col gap-3">
        {sorted.map((s, i) => (
          <div
            key={s.name}
            className={`flex items-center justify-between px-4 py-3 rounded-2xl ${
              i === 0 ? 'bg-yellow-900/50 border border-yellow-600/50' : 'bg-slate-800'
            }`}
          >
            <div className="flex items-center gap-3">
              <span className="text-2xl">{medals[i] || `${i + 1}.`}</span>
              <div>
                <p className="text-white font-bold">{s.name}</p>
              </div>
            </div>
            <p className="text-white font-bold text-xl">{s.score} <span className="text-slate-400 text-sm font-normal">Pkt</span></p>
          </div>
        ))}
      </div>

      <button
        onClick={onRestart}
        className="w-full max-w-sm py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold text-lg rounded-2xl"
      >
        Nochmal spielen 🔄
      </button>
    </div>
  )
}
