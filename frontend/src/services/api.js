const BASE = import.meta.env.VITE_API_URL || 'https://teri-hydropowerback.indevconsultancy.in'

export async function apiGet(path) {
  const res = await fetch(`${BASE}/${path.replace(/^\//, '')}`)
  if (!res.ok) throw new Error(`API ${res.status}`)
  return res.json()
}

// The API might return {catchment_geojson: {...}} or sometimes just the GeoJSON directly — handle both cases.
export function unwrapGeo(res) {
  if (res?.type === 'FeatureCollection' || res?.type === 'Feature') return res
  return res.catchment_geojson || res.subcatchment_geojson || res.geojson || res.data || res
}