import { distanceKm, distanceToNearestBorder } from './geo.js'

const LAENDER_STUFEN = [
  { maxKm: 0,     punkte: 100 },  // Pin liegt im Land (via Point-in-Polygon)
  { maxKm: 200,   punkte: 75 },
  { maxKm: 600,   punkte: 50 },
  { maxKm: 1500,  punkte: 25 },
  { maxKm: Infinity, punkte: 10 },
]

const HAUPTSTAEDTE_STUFEN = [
  { maxKm: 50,    punkte: 100 },
  { maxKm: 200,   punkte: 75 },
  { maxKm: 500,   punkte: 50 },
  { maxKm: 1500,  punkte: 25 },
  { maxKm: Infinity, punkte: 10 },
]

const LAENDER_BONUS = 25   // Hauptstädte: Pin im richtigen Land
const TIPP1_KOSTEN = 10
const TIPP2_KOSTEN = 20

/**
 * Berechnet Punkte für Kategorie 'laender'.
 * @param {[number,number]} pinKoord [lon, lat]
 * @param {object} ziel Eintrag aus laender.json
 * @param {boolean} imLand true = Pin liegt im Zielland (Point-in-Polygon)
 * @param {number} tippsGenutzt 0 | 1 | 2
 * @param {object|null} feature GeoJSON Feature für Grenz-Distanz
 */
export function berechneLandPunkte(pinKoord, ziel, imLand, tippsGenutzt, feature = null) {
  let basis
  let km

  if (imLand) {
    basis = 100
    km = 0
  } else {
    // Distanz zur nächsten Grenze, Fallback auf Centroid-Distanz
    km = (feature ? distanceToNearestBorder(pinKoord, feature) : null)
      ?? distanceKm(pinKoord, ziel.koordinaten)
    const stufe = LAENDER_STUFEN.find(s => km <= s.maxKm)
    basis = stufe.punkte
  }

  const tippAbzug = tippsGenutzt >= 2 ? TIPP1_KOSTEN + TIPP2_KOSTEN
                  : tippsGenutzt === 1 ? TIPP1_KOSTEN
                  : 0

  return {
    basis,
    tippAbzug,
    gesamt: Math.max(0, basis - tippAbzug),
    imLand,
    km,
  }
}

/**
 * Berechnet Punkte für Kategorie 'hauptstaedte'.
 * @param {[number,number]} pinKoord [lon, lat]
 * @param {object} ziel Eintrag aus hauptstaedte.json
 * @param {boolean} imRichtigenLand true = Pin im Land der Hauptstadt
 * @param {number} tippsGenutzt 0 | 1 | 2
 */
export function berechneHauptstadtPunkte(pinKoord, ziel, imRichtigenLand, tippsGenutzt) {
  const km = distanceKm(pinKoord, ziel.koordinaten)
  const stufe = HAUPTSTAEDTE_STUFEN.find(s => km <= s.maxKm)
  const basis = stufe.punkte

  // Länderbonus entfällt, wenn Tipp 2 (das Land) verwendet wurde
  const laenderBonus = imRichtigenLand && tippsGenutzt < 2 ? LAENDER_BONUS : 0

  const tippAbzug = tippsGenutzt >= 2 ? TIPP1_KOSTEN + TIPP2_KOSTEN
                  : tippsGenutzt === 1 ? TIPP1_KOSTEN
                  : 0

  return {
    basis,
    laenderBonus,
    tippAbzug,
    gesamt: Math.max(0, basis + laenderBonus - tippAbzug),
    imRichtigenLand,
    km,
  }
}
