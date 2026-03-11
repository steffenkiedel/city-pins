import { useEffect, useRef, useState } from 'react'
import * as d3 from 'd3'

const INITIAL_CENTER = [13, 51]   // Europa zentriert
const INITIAL_SCALE  = 600

const PIN_COLORS = ['#f59e0b', '#3b82f6', '#ec4899', '#10b981']

export default function WorldMap({
  players,          // [{name, color}]
  activePinIndex,   // welcher Spieler gerade pinnt (null = kein Input)
  pins,             // [{lon, lat}|{}] pro Spieler-Index
  onPinSet,         // (lon, lat) => void
  highlightId,      // land_id zum Einfärben
  highlightColor,   // 'green' | 'red'
  showAllPins,      // bool — alle Pins gleichzeitig zeigen (Result-Screen)
  zoomToPoints,     // [[lon,lat], ...] — Auto-Zoom auf diese Punkte (Result-Screen)
  targetPoint,      // [lon, lat] — richtige Antwort einzeichnen (Result-Screen)
}) {
  const svgRef  = useRef(null)
  const gRef    = useRef(null)
  const projRef = useRef(null)
  const zoomRef = useRef(null)
  const [geoData, setGeoData] = useState(null)

  // GeoJSON laden
  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}geodata/world.geojson`)
      .then(r => r.json())
      .then(setGeoData)
      .catch(err => console.error('GeoJSON laden fehlgeschlagen:', err))
  }, [])

  // ── 1. Karte aufbauen ────────────────────────────────────────────────────
  useEffect(() => {
    if (!geoData || !svgRef.current) return

    const svg = d3.select(svgRef.current)
    const width  = svgRef.current.clientWidth  || window.innerWidth
    const height = svgRef.current.clientHeight || window.innerHeight

    svg.selectAll('*').remove()

    const projection = d3.geoMercator()
      .center(INITIAL_CENTER)
      .scale(INITIAL_SCALE)
      .translate([width / 2, height / 2])
    projRef.current = projection

    const pathGen = d3.geoPath().projection(projection)

    const g = svg.append('g').attr('class', 'map-g')
    gRef.current = g

    g.append('rect')
      .attr('x', -50000).attr('y', -50000)
      .attr('width', 100000).attr('height', 100000)
      .attr('fill', '#1a3a5c')

    g.selectAll('path.country')
      .data(geoData.features)
      .join('path')
      .attr('class', d => `country country-${d.properties?.['ISO3166-1-Alpha-2'] || d.properties?.iso_a2 || d.id || ''}`)
      .attr('d', pathGen)
      .attr('fill', '#2d5016')
      .attr('stroke', '#4a7a30')
      .attr('stroke-width', 0.5)

    const zoom = d3.zoom()
      .scaleExtent([0.5, 40])
      .on('zoom', event => g.attr('transform', event.transform))
    zoomRef.current = zoom
    svg.call(zoom)

    svg.on('click', event => {
      if (activePinIndex === null || activePinIndex === undefined) return
      const [x, y] = d3.pointer(event)
      const transform = d3.zoomTransform(svg.node())
      const [mapX, mapY] = transform.invert([x, y])
      const coords = projection.invert([mapX, mapY])
      if (coords) onPinSet?.(coords[0], coords[1])
    })
  }, [geoData])

  // ── 2. Land einfärben ────────────────────────────────────────────────────
  useEffect(() => {
    if (!gRef.current || !highlightId) return
    const color = highlightColor === 'green' ? '#22c55e'
                : highlightColor === 'red'   ? '#ef4444'
                : '#f59e0b'
    gRef.current.selectAll(`path.country-${highlightId}`)
      .attr('fill', color)
      .attr('stroke', color)
  }, [highlightId, highlightColor, geoData])

  // ── 3. Pins zeichnen ─────────────────────────────────────────────────────
  useEffect(() => {
    if (!gRef.current || !projRef.current) return
    gRef.current.selectAll('.pin-group').remove()

    const pinsToShow = showAllPins
      ? pins.map((p, i) => ({ ...p, index: i })).filter(p => p.lon != null)
      : (pins[activePinIndex]?.lon != null
          ? [{ ...pins[activePinIndex], index: activePinIndex }]
          : [])

    pinsToShow.forEach(({ lon, lat, index }) => {
      const [px, py] = projRef.current([lon, lat])
      const color = PIN_COLORS[index % PIN_COLORS.length]
      const g = gRef.current.append('g')
        .attr('class', 'pin-group')
        .attr('transform', `translate(${px}, ${py - 18})`)

      g.append('circle').attr('r', 8).attr('fill', color).attr('stroke', 'white').attr('stroke-width', 2)
      g.append('line').attr('x1', 0).attr('y1', 8).attr('x2', 0).attr('y2', 18)
        .attr('stroke', color).attr('stroke-width', 3)

      if (showAllPins && players?.[index]) {
        g.append('text')
          .attr('y', -12)
          .attr('text-anchor', 'middle')
          .attr('fill', 'white')
          .attr('font-size', '10px')
          .attr('font-weight', 'bold')
          .attr('stroke', '#0f172a')
          .attr('stroke-width', 3)
          .attr('paint-order', 'stroke')
          .text(players[index].name)
      }
    })

    // Ziel-Marker (richtige Antwort)
    if (targetPoint?.[0] != null) {
      const [tx, ty] = projRef.current(targetPoint)
      const tg = gRef.current.append('g')
        .attr('class', 'pin-group target-marker')
        .attr('transform', `translate(${tx}, ${ty})`)

      // Weißer Kreis mit goldenem Rand
      tg.append('circle').attr('r', 10).attr('fill', 'white').attr('stroke', '#fbbf24').attr('stroke-width', 3)
      // Stern-Symbol
      tg.append('text')
        .attr('y', 5)
        .attr('text-anchor', 'middle')
        .attr('font-size', '12px')
        .text('★')
      // Label
      tg.append('text')
        .attr('y', -14)
        .attr('text-anchor', 'middle')
        .attr('fill', '#fbbf24')
        .attr('font-size', '10px')
        .attr('font-weight', 'bold')
        .attr('stroke', '#0f172a')
        .attr('stroke-width', 3)
        .attr('paint-order', 'stroke')
        .text('Ziel')
    }
  }, [pins, activePinIndex, showAllPins, players, targetPoint, geoData])

  // ── 4. Auto-Zoom: alle relevanten Punkte einpassen ───────────────────────
  useEffect(() => {
    if (!geoData || !zoomToPoints?.length || !svgRef.current || !projRef.current || !zoomRef.current) return

    const svg    = d3.select(svgRef.current)
    const width  = svgRef.current.clientWidth
    const height = svgRef.current.clientHeight

    const projected = zoomToPoints
      .filter(p => p?.[0] != null && p?.[1] != null)
      .map(p => projRef.current(p))
      .filter(Boolean)

    if (projected.length === 0) return

    const xs = projected.map(p => p[0])
    const ys = projected.map(p => p[1])
    const x0 = Math.min(...xs)
    const x1 = Math.max(...xs)
    const y0 = Math.min(...ys)
    const y1 = Math.max(...ys)

    // Mindest-Ausdehnung: entspricht ca. 1500 km auf der Karte → immer Nachbarländer sichtbar
    const minBbox = width * 0.35
    const bboxW = Math.max(x1 - x0, minBbox)
    const bboxH = Math.max(y1 - y0, minBbox)

    const padding = 60
    const scale = Math.min(
      (width  - padding * 2) / bboxW,
      (height - padding * 2) / bboxH,
      4.5  // max. Zoom: Nachbarländer bleiben sichtbar
    )

    const cx = (x0 + x1) / 2
    const cy = (y0 + y1) / 2
    const tx = width  / 2 - cx * scale
    const ty = height / 2 - cy * scale

    svg.transition().duration(750)
      .call(zoomRef.current.transform, d3.zoomIdentity.translate(tx, ty).scale(scale))

  }, [geoData, zoomToPoints])

  return (
    <svg
      ref={svgRef}
      className="map-container w-full h-full"
      style={{ background: '#1a3a5c', cursor: activePinIndex != null ? 'crosshair' : 'grab' }}
    />
  )
}
