import { useEffect, useState, useRef } from 'react'
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet'
import L from 'leaflet'
import { apiGet, unwrapGeo } from '../services/api'
import 'leaflet/dist/leaflet.css'
function shapeIcon(shape, color) {
  if (shape === 'dam') return L.divIcon({ className: '', html: `<div style="filter:drop-shadow(0 1px 2px rgba(0,0,0,.45))"><svg width="32" height="22" viewBox="0 0 32 22" xmlns="http://www.w3.org/2000/svg"><rect x="3" y="4" width="26" height="14" rx="2" fill="${color}" stroke="#fff" stroke-width="1.5"/><line x1="8" y1="4" x2="8" y2="18" stroke="#fff" stroke-width="1.3"/><line x1="12" y1="4" x2="12" y2="18" stroke="#fff" stroke-width="1.3"/><line x1="16" y1="4" x2="16" y2="18" stroke="#fff" stroke-width="1.3"/><line x1="20" y1="4" x2="20" y2="18" stroke="#fff" stroke-width="1.3"/><line x1="24" y1="4" x2="24" y2="18" stroke="#fff" stroke-width="1.3"/></svg></div>`, iconSize: [32, 22], iconAnchor: [16, 11], popupAnchor: [0, -11] })
  if (shape === 'triangle') return L.divIcon({ className: '', html: `<svg width="22" height="20" viewBox="0 0 22 20" style="filter:drop-shadow(0 1px 2px rgba(0,0,0,.5))" xmlns="http://www.w3.org/2000/svg"><polygon points="11,2 20,18 2,18" fill="${color}" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/></svg>`, iconSize: [22, 20], iconAnchor: [11, 12], popupAnchor: [0, -10] })
   const sh = { circle: `<div style="width:14px;height:14px;border-radius:50%;background:${color};border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.45)"></div>`, square: `<div style="width:14px;height:14px;background:${color};border:2px solid #fff;box-shadow:0 1px 3px rgba(0,0,0,.45)"></div>`, diamond: `<div style="width:12px;height:12px;background:${color};border:2px solid #fff;transform:rotate(45deg);box-shadow:0 1px 3px rgba(0,0,0,.45)"></div>` }
  return L.divIcon({ className: '', html: sh[shape] || sh.circle, iconSize: [16, 16], iconAnchor: [8, 8], popupAnchor: [0, -8] })
}
const SHAPE_MAP = {
  'Dam & Discharge Gauges': { shape: 'circle', color: '#facc15' },
  'Rain Gauge_AWLR': { shape: 'square', color: '#f97316' },
  'Junction': { shape: 'triangle', color: '#16a34a' },
}

const BASE = {
  street:      { label: 'Street (OSM)',  url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', attr: '© OpenStreetMap' },
  satellite:   { label: 'Satellite',     url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', attr: '© Esri' },
  topographic: { label: 'Topographic',   url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', attr: '© OpenTopoMap' },
  terrain:     { label: 'Terrain',       url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Shaded_Relief/MapServer/tile/{z}/{y}/{x}', attr: '© Esri' },
}

// styles (LAYERS se pehle define — stable refs)
const SUB_BASE = { color: '#1e3a5f', weight: 2, fillColor: '#1e3a5f', fillOpacity: 0.12, dashArray: '5 4' }
const SUB_HI   = { color: '#1e3a5f', weight: 2.5, fillColor: '#3a6ea5', fillOpacity: 0.55, dashArray: '5 4' }
const CATCH    = { color: '#0ea5e9', weight: 3, fillColor: '#0ea5e9', fillOpacity: 0.05 }
// 🔌 Regarding the API — styleFn is stable (same reference on every render → setStyle is not re-applied).
const LAYERS = [
  { key: 'catchment',    label: 'Catchment',        api: 'catchment_geojson',         color: '#0ea5e9', type: 'polygon',  swatch: 'poly', styleFn: () => CATCH },
  { key: 'subcatchment', label: 'Sub-Catchment',    api: 'subbasins_geojson',         color: '#1e3a5f', type: 'polygon',  swatch: 'poly', clickable: true, styleFn: () => SUB_BASE },
  { key: 'rivers',       label: 'River network',    api: 'rivers_geojson',            color: '#2563eb', type: 'line',     swatch: 'line', styleFn: () => ({ color: '#2563eb', weight: 2.5, fillOpacity: 0 }) },
  { key: 'dam',          label: 'Chukha Dam',       api: 'dam_geojson',               color: '#ef4444', type: 'dam',      swatch: 'dam' },
  { key: 'stations',     label: 'Gauges (AWLR)',    api: 'stations_geojson',          color: '#f97316', type: 'stations', swatch: 'square',   markerShape: 'square' },
  { key: 'junctions',    label: 'Junctions',        api: 'junctions_geojson',         color: '#16a34a', type: 'stations', swatch: 'triangle', markerShape: 'triangle', defaultOff: true },
  { key: 'discharge',    label: 'Discharge Gauges', api: 'discharge_gauges_geojson',  color: '#fce40c', type: 'stations', swatch: 'circle',   markerShape: 'circle' },
   { key: 'availableStations', label: 'Available Stations', api: 'available_stations_geojson', color: '#4a580a', type: 'stations', swatch: 'diamond', markerShape: 'diamond' },
]
function Swatch({ shape, color }) {
  const ring = { boxShadow: '0 0 0 1px #cbd5e1' }
    if (shape === 'diamond')  return <span style={{ width: 9, height: 9, background: color, display: 'inline-block', border: '1.5px solid #fff', transform: 'rotate(45deg)', margin: '1px 2px', ...ring }} />
  if (shape === 'triangle') return <span style={{ width: 0, height: 0, borderLeft: '6px solid transparent', borderRight: '6px solid transparent', borderBottom: `11px solid ${color}`, display: 'inline-block' }} />
  if (shape === 'line')     return <span style={{ width: 16, height: 0, borderTop: `3px solid ${color}`, display: 'inline-block' }} />
  if (shape === 'poly')     return <span style={{ width: 11, height: 11, border: `1.5px dashed ${color}`, background: `${color}22`, display: 'inline-block' }} />
  if (shape === 'dam')      return <svg width="14" height="14" viewBox="0 0 22 22"><rect x="3" y="4" width="16" height="14" rx="2" fill={color} stroke="#fff" strokeWidth="1.3" /></svg>
  return <span style={{ width: 11, height: 11, borderRadius: '50%', background: color, display: 'inline-block', border: '1.5px solid #fff', ...ring }} />
}

function popupHTML(title, color, rows) {
  return `<div class="mp-head" style="background:${color}">${title}</div><div class="mp-body">${rows.map(([k, v]) => `<div class="mp-row"><span class="mp-k">${k}</span><span class="mp-v">${String(v)}</span></div>`).join('')}</div>`
}

function FitBounds({ geo }) {
  const map = useMap()
  useEffect(() => {
    const group = L.featureGroup()
    Object.values(geo).forEach((d) => d && L.geoJSON(d).eachLayer((l) => group.addLayer(l)))
    if (group.getLayers().length) map.fitBounds(group.getBounds(), { padding: [30, 30] })
  }, [geo, map])
  return null
}

export default function CatchmentMap({ onSelect, selected }) {
  const [base, setBase] = useState('street')
  const [geo, setGeo] = useState({})
  const [visible, setVisible] = useState({})
  const [reloadKey, setReloadKey] = useState(0)
  const [spinning, setSpinning] = useState(false)
      const [panelOpen, setPanelOpen] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 1024)   // desktop: default open, mobile: default closed
   const selRef = useRef(null)
  const polyRef = useRef({})   // __id → subbasin polygon (point-click se highlight)
    const subInfoRef = useRef({})   // subbasins-locations API → name → {area, parameter}

  function refreshMap() { setSpinning(true); onSelect && onSelect(null); setReloadKey((k) => k + 1); setTimeout(() => setSpinning(false), 800) }
  useEffect(() => { if (!selected && selRef.current) { try { selRef.current.setStyle(SUB_BASE) } catch {} ; selRef.current = null } }, [selected])

  function selectSub(layer, props) {
    if (selRef.current && selRef.current !== layer) { try { selRef.current.setStyle(SUB_BASE) } catch {} }
    try { layer.setStyle(SUB_HI) } catch {}
    selRef.current = layer
    onSelect && onSelect({ type: 'subbasin', props })
  }

  useEffect(() => {
    LAYERS.forEach((ly) => {
      apiGet(ly.api).then((res) => {
        const gj = unwrapGeo(res)
               if (ly.clickable) {
          const feats = gj.type === 'FeatureCollection' ? gj.features : [gj]
          feats.forEach((f, idx) => { f.properties = f.properties || {}; f.properties.__id = idx })

        }
        setGeo((g) => ({ ...g, [ly.key]: gj }))
               setVisible((v) => ({ ...v, [ly.key]: !ly.defaultOff, ...(ly.key === 'availableStations' ? { avRN: true, avRV: true } : {}) }))
      }).catch((e) => console.error(`${ly.key} api fail:`, e))
    })
  }, [reloadKey])
  
  // 🔌 subbasins-locations → har subbasin ka area + parameter (hover ke liye)
  useEffect(() => {
    apiGet('subbasins-locations')
      .then((res) => {
        const list = Array.isArray(res) ? res : (res.data || res.subbasins || res.locations || res.features || [])
        const map = {}
        list.forEach((item) => {
          const pr = item.properties || item
                  const nm = String(pr.subbasin_name || pr.name || pr.Name || pr.subbasin || pr.SUBBASIN || '').toLowerCase()
          if (nm) map[nm] = pr
        })
        subInfoRef.current = map
        console.log('🔎 subbasins-locations', map)
      })
      .catch((e) => console.error('subbasins-locations fail:', e))
  }, [reloadKey])

  const toggle = (k) => setVisible((v) => ({ ...v, [k]: !v[k] }))

  return (
    <div className="relative isolate h-[440px] overflow-hidden rounded-2xl border border-slate-200">
      <MapContainer center={[27.08, 89.58]} zoom={10} className="h-full w-full">
        <TileLayer key={base} url={BASE[base].url} attribution={BASE[base].attr} />
        <FitBounds geo={geo} />

        {LAYERS.map((ly) =>
                   ((ly.key === 'availableStations' ? (visible.avRN || visible.avRV) : visible[ly.key]) && geo[ly.key]) ? (
                      <GeoJSON
                           key={ly.key + '-' + reloadKey + (ly.key === 'availableStations' ? `-${!!visible.avRN}-${!!visible.avRV}` : '')}
              data={geo[ly.key]}
              interactive={ly.key !== 'catchment'}
              style={ly.styleFn}
              filter={ly.key === 'availableStations' ? (feat) => {
                const t = String(feat.properties?.station_type || '').toUpperCase()
                return t === 'RN' ? !!visible.avRN : !!visible.avRV
              } : undefined}
                           pointToLayer={(f, latlng) => {
                // Available Stations → RN/RV alag color
                if (ly.key === 'availableStations') {
                  const t = String(f.properties?.station_type || '').toUpperCase()
                  const color = t === 'RN' ? '#693e8d' : '#e00a80'   // RN = teal, RV = pink
                  return L.marker(latlng, { icon: shapeIcon('diamond', color) })
                }
                if (ly.type === 'stations') {
                  const sm = ly.markerShape ? { shape: ly.markerShape, color: ly.color } : SHAPE_MAP[f.properties?.station_type] || { shape: 'circle', color: '#0ea5e9' }
                  return L.marker(latlng, { icon: shapeIcon(sm.shape, sm.color) })
                }
                return L.marker(latlng, { icon: shapeIcon('dam', ly.color) })
              }}
              onEachFeature={(f, layer) => {
                               if (ly.clickable) {
                  const p = f.properties || {}
                  const sname = p.Name || p.name || p.subbasin || p.SUBBASIN || ('Subbasin ' + ((p.__id ?? 0) + 1))
                  // hover par subbasins-locations API se Area + Parameter
                                    layer.bindTooltip(() => {
                    const info = subInfoRef.current[String(sname).toLowerCase()] || {}
                    const area = info.area != null ? `${Number(info.area).toFixed(2)} km²` : '—'
                    const peri = info.perimeter != null ? `${(info.perimeter / 1000).toFixed(2)} km` : '—'
                    return `<b style="color:#1e3a5f">${sname}</b><br/>Area: ${area}<br/>Perimeter: ${peri}`
                  }, { sticky: true, direction: 'top' })
                  layer.on('click', () => selectSub(layer, p))
                                               } else if (ly.key !== 'catchment') {
                  const p = f.properties || {}
                  const title = p.station_name || p.station || p.name || p.junction || p.node || ly.label
                  const rows = Object.entries(p).filter(([k]) => k !== '__id')
                  let html = popupHTML(title, ly.color, rows)
                  // Available Stations → "View More" button
                  if (ly.key === 'availableStations') {
                    html += `<div style="padding:8px 12px 10px"><button class="vm-btn" style="width:100%;background:#1e3a5f;color:#fff;border:none;border-radius:8px;padding:7px;font-weight:700;font-size:12px;cursor:pointer">View More →</button></div>`
                  }
                  layer.bindPopup(html)
                  if (ly.key === 'availableStations') {
                    layer.on('popupopen', (e) => {
                      const btn = e.popup.getElement()?.querySelector('.vm-btn')
                      if (btn) btn.onclick = () => { onSelect && onSelect({ type: 'station', props: p }); layer.closePopup() }
                    })
                  }
                }
              }}
             
            />
                  ) : null
        )}

       
      </MapContainer>

          {/* Mobile toggle button — visible only on small screens. */}
      <button
        onClick={() => setPanelOpen((v) => !v)}
             className="absolute right-3 top-3 z-[1100] rounded-lg bg-white/95 px-3 py-2 text-xs font-bold text-slate-700 shadow-lg"
      >
        {panelOpen ? '✕ Close' : '☰ Layers'}
      </button>

      {/* Control Panel — Toggle on mobile, always open on desktop. */}
              <div className={`${panelOpen ? 'block' : 'hidden'} absolute right-3 top-14 bottom-3 z-[1000] w-[200px] overflow-y-auto rounded-xl bg-white/95 p-3 text-[13px] shadow-lg lg:w-[235px]`}>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700">Map Layers</span>
          <button onClick={refreshMap} title="Refresh" className="grid h-7 w-7 cursor-pointer place-items-center rounded-lg border border-slate-200 bg-slate-50 text-base text-blue-600"><span className={`inline-block leading-none ${spinning ? 'map-refresh-spin' : ''}`}>⟳</span></button>
        </div>
        {Object.entries(BASE).map(([k, v]) => (<label key={k} className="flex cursor-pointer items-center gap-2 py-0.5"><input type="radio" name="base" checked={base === k} onChange={() => setBase(k)} /> {v.label}</label>))}
        <hr className="my-2 border-slate-200" />
                             {LAYERS.map((ly) => {
          if (ly.key === 'availableStations') return null   // RN/RV alag checkbox niche
          const g = geo[ly.key]
          const count = g ? (g.features?.length ?? (g.type === 'Feature' ? 1 : 0)) : 0
          return (
            <label key={ly.key} className="flex cursor-pointer items-center gap-2 py-[3px]">
              <input type="checkbox" checked={!!visible[ly.key]} onChange={() => toggle(ly.key)} />
              <Swatch shape={ly.swatch} color={ly.color} />
              <span>{ly.label}</span>
              {count > 0 && (
                <span className="ml-auto rounded-full bg-slate-100 px-1.5 text-[10px] font-semibold text-slate-500">{count}</span>
              )}
                       </label>
          )
        })}

               {/* Available Stations → RN / RV alag checkbox */}
        {geo.availableStations && (() => {
          const feats = geo.availableStations.features || []
          const rn = feats.filter((f) => String(f.properties?.station_type || '').toUpperCase() === 'RN').length
          const rv = feats.length - rn
          return (
            <>
              <div className="mt-2 mb-1 text-[11px] font-semibold text-slate-500">AVAILABLE STATIONS</div>
              <label className="flex cursor-pointer items-center gap-2 py-[3px]">
                <input type="checkbox" checked={!!visible.avRN} onChange={() => toggle('avRN')} />
                <Swatch shape="diamond" color="#693e8d" /> <span>RN · Rain</span>
                {rn > 0 && <span className="ml-auto rounded-full bg-slate-100 px-1.5 text-[10px] font-semibold text-slate-500">{rn}</span>}
              </label>
              <label className="flex cursor-pointer items-center gap-2 py-[3px]">
                <input type="checkbox" checked={!!visible.avRV} onChange={() => toggle('avRV')} />
                <Swatch shape="diamond" color="#e00a80" /> <span>RV · Water level</span>
                {rv > 0 && <span className="ml-auto rounded-full bg-slate-100 px-1.5 text-[10px] font-semibold text-slate-500">{rv}</span>}
              </label>
            </>
          )
        })()}
      </div>
    </div>
  )
}