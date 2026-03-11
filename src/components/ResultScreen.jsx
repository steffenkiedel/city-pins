import WorldMap from './WorldMap.jsx'

export default function ResultScreen({ result, settings, roundIndex, totalRounds, onNext, onEndEarly }) {
  const { spieler } = settings
  const { pins, question } = result

  const beste = [...pins].sort((a, b) => b.punkte - a.punkte)[0]

  return (
    <div className="flex flex-col h-full">
      {/* Karte mit allen Pins */}
      <div className="flex-1 relative">
        <WorldMap
          players={spieler}
          activePinIndex={null}
          pins={pins.map(p => p.koordinaten ? { lon: p.koordinaten[0], lat: p.koordinaten[1] } : {})}
          highlightId={question.land_id || question.id}
          highlightColor="green"
          showAllPins={true}
          zoomToPoints={[
            question.koordinaten,
            ...pins.filter(p => p.koordinaten).map(p => p.koordinaten),
          ]}
          targetPoint={settings.kategorie === 'hauptstaedte' ? question.koordinaten : null}
        />
      </div>

      {/* Ergebnis-Karte */}
      <div className="bg-slate-800 rounded-t-2xl px-4 pt-4 pb-3 shrink-0 max-h-[55%] overflow-y-auto">
        {/* Ziel-Info */}
        <div className="flex items-center gap-3 mb-3">
          <div className="text-3xl">{question.flagge || '🏛️'}</div>
          <div>
            <p className="text-white font-bold text-lg">{question.name}</p>
            <p className="text-slate-400 text-sm">{question.info}</p>
          </div>
        </div>

        {/* Fun Fact */}
        <div className="bg-slate-700 rounded-xl px-3 py-2 mb-3">
          <p className="text-yellow-400 text-xs font-bold mb-1">💡 Fun Fact</p>
          <p className="text-slate-200 text-sm">{question.fun_fact}</p>
        </div>

        {/* Punkte pro Spieler */}
        <div className="flex flex-col gap-2 mb-3">
          {pins.map((p, i) => (
            <div
              key={i}
              className={`flex items-center justify-between px-3 py-2 rounded-xl ${
                p.punkte === beste.punkte ? 'bg-yellow-900/40 border border-yellow-600/40' : 'bg-slate-700'
              }`}
            >
              <div className="flex items-center gap-2">
                <span style={{ color: spieler[i]?.color }} className="text-lg">●</span>
                <div>
                  <p className="text-white font-semibold text-sm">{spieler[i]?.name}</p>
                  <p className="text-slate-400 text-xs">
                    {p.km != null ? `${p.km.toLocaleString()} km entfernt` : '—'}
                    {p.imRichtigenLand && settings.kategorie === 'hauptstaedte' && (
                      <span className="text-green-400 ml-1">+ richtiges Land ✓</span>
                    )}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-white font-bold text-lg">{p.punkte} Pkt</p>
                {p.tippAbzug > 0 && (
                  <p className="text-red-400 text-xs">−{p.tippAbzug} Tipp</p>
                )}
                {p.laenderBonus > 0 && (
                  <p className="text-green-400 text-xs">+{p.laenderBonus} Bonus</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex gap-2">
          {roundIndex + 1 < totalRounds && (
            <button
              onClick={onEndEarly}
              className="py-3 px-4 bg-slate-700 hover:bg-slate-600 text-slate-300 font-semibold text-sm rounded-xl"
            >
              ✕ Beenden
            </button>
          )}
          <button
            onClick={onNext}
            className="flex-1 py-3 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white font-bold text-base rounded-xl"
          >
            {roundIndex + 1 < totalRounds ? 'Nächste Runde →' : '🏆 Ergebnis anzeigen'}
          </button>
        </div>
      </div>
    </div>
  )
}
