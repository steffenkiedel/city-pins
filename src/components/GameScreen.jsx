import { useState, useEffect, useRef } from 'react'
import WorldMap from './WorldMap.jsx'
import { naechsteFrage } from '../lib/questions.js'
import { getTipp } from '../lib/hints.js'
import { berechneLandPunkte, berechneHauptstadtPunkte } from '../lib/scoring.js'
import { distanceKm, isPointInFeature, findFeatureById } from '../lib/geo.js'

export default function GameScreen({ settings, roundIndex, totalRounds, usedIds, onRoundComplete, onEndEarly }) {
  const { kategorie, schwierigkeit, spieler } = settings
  const [frage, setFrage] = useState(null)
  const [aktiverSpielerIdx, setAktiverSpielerIdx] = useState(0)
  const [pins, setPins] = useState(Array(spieler.length).fill(null))  // [{lon,lat}|null]
  const [tippsProSpieler, setTippsProSpieler] = useState(Array(spieler.length).fill(0))
  const [tippText, setTippText] = useState('')
  const [tippVisible, setTippVisible] = useState(false)
  const [geoJson, setGeoJson] = useState(null)
  const [warteModus, setWarteModus] = useState(false)  // Zwischen zwei Spielern warten

  // Frage laden
  useEffect(() => {
    const f = naechsteFrage(kategorie, schwierigkeit, usedIds, roundIndex)
    setFrage(f)
    setAktiverSpielerIdx(0)
    setPins(Array(spieler.length).fill(null))
    setTippsProSpieler(Array(spieler.length).fill(0))
    setTippText('')
    setTippVisible(false)
    setWarteModus(false)
  }, [roundIndex])

  // GeoJSON für Point-in-Polygon
  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}geodata/world.geojson`)
      .then(r => r.json())
      .then(setGeoJson)
      .catch(() => {})
  }, [])

  if (!frage) return <div className="flex items-center justify-center h-full text-white">Laden…</div>

  const aktiverSpieler = spieler[aktiverSpielerIdx]
  const alleGepinnt = pins.every(p => p !== null)

  function handlePinSet(lon, lat) {
    if (warteModus) return
    const neuerPin = { lon, lat }
    setPins(prev => prev.map((p, i) => i === aktiverSpielerIdx ? neuerPin : p))
  }

  function handleTipp() {
    const bisherigeTipps = tippsProSpieler[aktiverSpielerIdx]
    if (bisherigeTipps >= 2) return
    const neueTipps = bisherigeTipps + 1
    setTippsProSpieler(prev => prev.map((t, i) => i === aktiverSpielerIdx ? neueTipps : t))
    setTippText(getTipp(kategorie, frage, neueTipps))
    setTippVisible(true)
  }

  function handleFertig() {
    if (!pins[aktiverSpielerIdx]) return

    if (aktiverSpielerIdx < spieler.length - 1) {
      // Nächster Spieler dran
      setWarteModus(true)
      setTippVisible(false)
    } else {
      // Alle Spieler haben gepinnt → Auswertung
      auswerten()
    }
  }

  function handleWeiter() {
    // Von Warte-Modus zum nächsten Spieler
    setAktiverSpielerIdx(i => i + 1)
    setWarteModus(false)
    setTippText('')
    setTippVisible(false)
  }

  function auswerten() {
    const zielKoord = frage.koordinaten
    const ergebnisse = spieler.map((_, i) => {
      const pin = pins[i]
      if (!pin) return { punkte: 0, km: null, imRichtigenLand: false }

      const pinKoord = [pin.lon, pin.lat]
      const km = distanceKm(pinKoord, zielKoord)

      let imLand = false
      let feature = null
      if (geoJson) {
        const landId = kategorie === 'laender' ? frage.id : frage.land_id
        feature = findFeatureById(landId, geoJson)
        imLand = isPointInFeature(pinKoord, feature)
      }

      const ergebnis = kategorie === 'laender'
        ? berechneLandPunkte(pinKoord, frage, imLand, tippsProSpieler[i], feature)
        : berechneHauptstadtPunkte(pinKoord, frage, imLand, tippsProSpieler[i])

      return { ...ergebnis, pin: pinKoord }
    })

    onRoundComplete({
      pins: ergebnisse.map((e, i) => ({
        spielerIdx: i,
        koordinaten: pins[i] ? [pins[i].lon, pins[i].lat] : null,
        punkte: e.gesamt,
        km: e.km,
        imRichtigenLand: e.imRichtigenLand ?? e.imLand,
        laenderBonus: e.laenderBonus ?? 0,
        tippAbzug: e.tippAbzug,
        basis: e.basis,
      })),
    }, frage)
  }

  // Warte-Screen: Pin des letzten Spielers verstecken, damit nächster Spieler nicht schummeln kann
  if (warteModus) {
    const naechster = spieler[aktiverSpielerIdx + 1]
    return (
      <div className="flex flex-col items-center justify-center h-full bg-slate-900 gap-6 px-6">
        <div className="text-center">
          <div className="text-5xl mb-3">🤝</div>
          <p className="text-white text-xl font-bold">Gerät weitergeben!</p>
          <p className="text-slate-400 mt-2">
            Jetzt ist <span style={{ color: naechster.color }} className="font-bold">{naechster.name}</span> dran.
          </p>
        </div>
        <button
          onClick={handleWeiter}
          className="w-full max-w-xs py-4 bg-blue-600 text-white font-bold text-lg rounded-2xl"
        >
          Ich bin bereit →
        </button>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-800 shrink-0">
        <div>
          <p className="text-slate-400 text-xs">Runde {roundIndex + 1} / {totalRounds}</p>
          <p className="text-white font-bold text-lg">
            {kategorie === 'laender' ? '🗺️' : '🏛️'} Wo liegt…
          </p>
          <p className="text-yellow-400 font-bold text-xl">{frage.name}?</p>
        </div>
        <div className="flex flex-col items-end gap-1">
          {spieler.length > 1 && (
            <div className="text-right">
              <p className="text-xs text-slate-400">Jetzt spielt</p>
              <p className="font-bold" style={{ color: aktiverSpieler.color }}>{aktiverSpieler.name}</p>
            </div>
          )}
          <button
            onClick={onEndEarly}
            className="text-xs text-slate-500 hover:text-slate-300 px-2 py-1 rounded-lg hover:bg-slate-700 transition-all"
          >
            ✕ Beenden
          </button>
        </div>
      </div>

      {/* Scoreboard (Mehrspielermodus) */}
      {spieler.length > 1 && (
        <div className="flex gap-2 px-4 py-2 bg-slate-900 border-b border-slate-700 shrink-0 overflow-x-auto">
          {spieler.map((s, i) => (
            <div
              key={i}
              className={`flex items-center gap-1 px-2 py-1 rounded-lg text-sm ${
                i === aktiverSpielerIdx ? 'bg-slate-700' : 'opacity-60'
              }`}
            >
              <span style={{ color: s.color }}>●</span>
              <span className="text-white font-medium">{s.name}</span>
              <span className="text-slate-300">{s.score} Pkt</span>
              {pins[i] && <span className="text-green-400">✓</span>}
            </div>
          ))}
        </div>
      )}

      {/* Karte */}
      <div className="flex-1 relative">
        <WorldMap
          players={spieler}
          activePinIndex={aktiverSpielerIdx}
          pins={pins.map(p => p ? { lon: p.lon, lat: p.lat } : {})}
          onPinSet={handlePinSet}
          showAllPins={false}
        />
        {!pins[aktiverSpielerIdx] && (
          <div className="absolute bottom-24 left-0 right-0 flex justify-center pointer-events-none">
            <div className="bg-black/70 text-white text-sm px-4 py-2 rounded-full">
              Tippe auf die Karte, um einen Pin zu setzen
            </div>
          </div>
        )}
      </div>

      {/* Tipp-Box */}
      {tippVisible && (
        <div className="bg-blue-900/80 px-4 py-3 text-blue-200 text-sm flex items-start gap-2 shrink-0">
          <span>💡</span>
          <span>{tippText}</span>
        </div>
      )}

      {/* Buttons */}
      <div className="flex gap-3 px-4 py-3 bg-slate-800 shrink-0">
        <button
          onClick={handleTipp}
          disabled={tippsProSpieler[aktiverSpielerIdx] >= 2}
          className="flex-1 py-3 rounded-xl font-semibold text-sm bg-slate-700 text-slate-300 disabled:opacity-40 active:bg-slate-600"
        >
          {tippsProSpieler[aktiverSpielerIdx] === 0 && '💡 Tipp (−10)'}
          {tippsProSpieler[aktiverSpielerIdx] === 1 && '💡 Tipp 2 (−20)'}
          {tippsProSpieler[aktiverSpielerIdx] >= 2 && '💡 Keine Tipps mehr'}
        </button>
        <button
          onClick={handleFertig}
          disabled={!pins[aktiverSpielerIdx]}
          className="flex-[2] py-3 rounded-xl font-bold text-base bg-blue-600 text-white disabled:opacity-40 active:bg-blue-700"
        >
          {aktiverSpielerIdx < spieler.length - 1 ? 'Fertig →' : '🏁 Auswerten'}
        </button>
      </div>
    </div>
  )
}
