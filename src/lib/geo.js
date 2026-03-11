import * as turf from '@turf/turf'

/**
 * Berechnet die Distanz in km zwischen zwei Koordinaten.
 * @param {[number, number]} from [lon, lat]
 * @param {[number, number]} to   [lon, lat]
 */
export function distanceKm(from, to) {
  const p1 = turf.point(from)
  const p2 = turf.point(to)
  return Math.round(turf.distance(p1, p2, { units: 'kilometers' }))
}

/**
 * Prüft, ob ein Punkt innerhalb eines GeoJSON-Feature-Polygons liegt.
 * @param {[number, number]} point [lon, lat]
 * @param {object} feature GeoJSON Feature mit Polygon/MultiPolygon
 */
export function isPointInFeature(point, feature) {
  if (!feature || !feature.geometry) return false
  try {
    const pt = turf.point(point)
    return turf.booleanPointInPolygon(pt, feature)
  } catch {
    return false
  }
}

/**
 * Berechnet die minimale Distanz in km vom Pin zur nächsten Landesgrenze.
 * @param {[number, number]} point [lon, lat]
 * @param {object} feature GeoJSON Feature (Polygon oder MultiPolygon)
 */
export function distanceToNearestBorder(point, feature) {
  if (!feature?.geometry) return null
  try {
    const pt = turf.point(point)
    const geom = feature.geometry
    const rings = geom.type === 'Polygon'
      ? geom.coordinates
      : geom.coordinates.flat(1)   // MultiPolygon → alle Ringe flach

    let minDist = Infinity
    for (const ring of rings) {
      const dist = turf.pointToLineDistance(pt, turf.lineString(ring), { units: 'kilometers' })
      if (dist < minDist) minDist = dist
    }
    return minDist === Infinity ? null : Math.round(minDist)
  } catch {
    return null
  }
}

/**
 * Findet das GeoJSON-Feature für eine land_id.
 * @param {string} landId ISO-A2-Code (z.B. 'DE')
 * @param {object} geoJson FeatureCollection
 */
export function findFeatureById(landId, geoJson) {
  if (!geoJson?.features) return null
  return geoJson.features.find(f =>
    f.properties?.['ISO3166-1-Alpha-2'] === landId ||
    f.properties?.iso_a2 === landId ||
    f.id === landId
  ) ?? null
}
