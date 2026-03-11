/**
 * Gibt den Tipp-Text zurück für Stufe 1 und 2.
 * Kategorie 'laender':   Tipp1 = Kontinent, Tipp2 = 2 Nachbarländer
 * Kategorie 'hauptstaedte': Tipp1 = Kontinent, Tipp2 = das Land
 */
export function getTipp(kategorie, ziel, stufe) {
  if (kategorie === 'laender') {
    if (stufe === 1) return `Diese Land liegt in: ${ziel.kontinent}`
    if (stufe === 2) {
      const nachbarn = ziel.nachbarlaender?.slice(0, 2)
      if (!nachbarn?.length) return 'Dieses Land hat keine direkten Nachbarländer (Inselstaat).'
      return `Zwei Nachbarländer: ${nachbarn.join(' und ')}`
    }
  }

  if (kategorie === 'hauptstaedte') {
    if (stufe === 1) return `Diese Hauptstadt liegt in: ${ziel.kontinent}`
    if (stufe === 2) return `Diese Hauptstadt liegt in: ${ziel.land}`
  }

  return ''
}
