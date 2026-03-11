import laender from '../data/laender.json'
import hauptstaedte from '../data/hauptstaedte.json'

const STUFEN_REIHENFOLGE = ['einfach', 'mittel', 'schwer']

/**
 * Filtert Fragen nach Kategorie und Schwierigkeit.
 * Bei 'aufsteigend' wird die Schwierigkeit dynamisch übergeben.
 */
export function getFragenPool(kategorie, schwierigkeit) {
  const daten = kategorie === 'laender' ? laender : hauptstaedte
  if (schwierigkeit === 'aufsteigend') return daten  // alle, wird extern gefiltert
  return daten.filter(d => d.schwierigkeit === schwierigkeit)
}

/**
 * Wählt eine zufällige Frage aus dem Pool, die noch nicht gespielt wurde.
 */
export function naechsteFrage(kategorie, schwierigkeit, usedIds, roundIndex) {
  let pool = getFragenPool(kategorie, schwierigkeit)

  // Aufsteigend: Schwierigkeit nach je 3 Runden erhöhen
  if (schwierigkeit === 'aufsteigend') {
    const stufenIndex = Math.min(Math.floor(roundIndex / 3), 2)
    const stufe = STUFEN_REIHENFOLGE[stufenIndex]
    const daten = kategorie === 'laender' ? laender : hauptstaedte
    pool = daten.filter(d => d.schwierigkeit === stufe)
  }

  const verfuegbar = pool.filter(d => !usedIds.includes(d.id))

  // Pool erschöpft → alle wieder freigeben (außer aktuelle)
  const quelle = verfuegbar.length > 0 ? verfuegbar : pool

  const idx = Math.floor(Math.random() * quelle.length)
  return quelle[idx]
}
