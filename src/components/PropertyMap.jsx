import { useMemo, useState } from 'react'
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet'
import { MapPin, Navigation, ZoomIn } from 'lucide-react'
import 'leaflet/dist/leaflet.css'
import { getLocation, locationGroups } from '../data/locations.js'
import { loadProperties } from '../data/demoStore.js'

function FitToPoints({ points }) {
  const map = useMap()
  useMemo(() => { if (points.length > 1) map.fitBounds(points.map((point) => point.coordinates), { padding: [25, 25], maxZoom: 6 }) }, [map, points])
  return null
}

export default function PropertyMap({ focus = 'Bihar', compact = false }) {
  const properties = loadProperties()
  const [selected, setSelected] = useState(null)
  const points = locationGroups.flatMap((group) => group.locations.map((location) => ({ ...location, state: group.state })))
  const mapCenter = focus === 'Bihar' ? [25.3, 85.4] : [22.5, 80.5]
  const selectedProperties = selected ? properties.filter((property) => property.district === selected.name) : []
  return <div className={`property-map relative overflow-hidden border border-forest/15 bg-cream ${compact ? 'h-[300px]' : 'h-[480px]'}`}>
    <MapContainer center={mapCenter} zoom={focus === 'Bihar' ? 6 : 5} scrollWheelZoom={false} className="!h-full !w-full">
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <FitToPoints points={points} />
      {points.map((point) => <CircleMarker key={`${point.state}-${point.name}`} center={point.coordinates} radius={selected?.name === point.name ? 9 : 6} pathOptions={{ color: '#263B32', fillColor: selected?.name === point.name ? '#8C9B83' : '#F5F2E9', fillOpacity: 1, weight: 2 }} eventHandlers={{ click: () => setSelected(point) }}><Popup><strong>{point.name}</strong><br />{point.state}<br /><span className="font-mono text-xs">{properties.filter((property) => property.district === point.name).length} fictional demo properties</span></Popup></CircleMarker>)}
    </MapContainer>
    <div className="pointer-events-none absolute left-4 top-4 z-[400] max-w-[230px] bg-ivory/95 p-4 shadow-sm backdrop-blur"><p className="eyebrow text-sage-dark">Location map / demo</p><p className="mt-2 font-serif text-xl text-forest">Explore sample locations</p><p className="mt-2 text-xs leading-5 text-charcoal/55">Approximate city and district-centre pins only. Not surveyed parcel boundaries.</p></div>
    <div className="absolute bottom-4 left-4 z-[400] flex items-center gap-3 bg-ivory/95 px-3 py-2 text-[10px] text-charcoal/60 shadow-sm"><span className="size-2 rounded-full border border-forest bg-sage" />Fictional demo location <span className="text-charcoal/25">·</span><span>OSM base map</span></div>
    {selected && <div className="absolute bottom-4 right-4 z-[400] w-[min(260px,calc(100%-2rem))] bg-forest p-4 text-ivory shadow-lg"><button onClick={() => setSelected(null)} className="absolute right-3 top-2 text-ivory/60 hover:text-ivory" aria-label="Close selected location">×</button><p className="eyebrow text-sage">Selected location</p><p className="mt-2 font-serif text-2xl">{selected.name}</p><p className="mt-1 text-xs text-ivory/60">{selected.state}</p><div className="mt-4 flex items-center gap-2 border-t border-ivory/15 pt-3 text-xs"><MapPin size={14} /> {selectedProperties.length} fictional sample {selectedProperties.length === 1 ? 'property' : 'properties'}</div></div>}
    <div className="absolute right-4 top-4 z-[400] flex flex-col gap-2"><span className="flex size-9 items-center justify-center bg-ivory/95 text-forest shadow-sm"><Navigation size={15} /></span><span className="flex size-9 items-center justify-center bg-ivory/95 text-forest shadow-sm"><ZoomIn size={15} /></span></div>
  </div>
}
