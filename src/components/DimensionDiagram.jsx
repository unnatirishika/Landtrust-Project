import { ArrowDown, ArrowLeftRight, Ruler } from 'lucide-react'

export default function DimensionDiagram({ property, compact = false }) {
  const available = property.frontage && property.depth
  return <div className={`dimension-diagram ${compact ? 'dimension-diagram-compact' : ''}`}>
    <div className="flex items-center justify-between"><span className="eyebrow text-charcoal/45">Plot dimensions</span><Ruler size={14} className="text-sage-dark" /></div>
    {available ? <div className="relative mt-4 h-28 border border-forest/25 bg-sage/10">
      <span className="absolute left-1/2 top-1 -translate-x-1/2 font-mono text-[10px] text-forest">{property.frontage} {property.dimensionUnit} frontage</span>
      <ArrowLeftRight size={15} className="absolute left-1/2 top-7 -translate-x-1/2 text-sage-dark" />
      <span className="absolute bottom-1 left-1/2 -translate-x-1/2 font-mono text-[10px] text-forest">{property.frontage} × {property.depth} {property.dimensionUnit}</span>
      <span className="absolute right-1 top-1/2 -translate-y-1/2 rotate-90 font-mono text-[10px] text-forest">{property.depth} {property.dimensionUnit} depth</span>
      <ArrowDown size={15} className="absolute right-10 top-1/2 -translate-y-1/2 text-sage-dark" />
    </div> : <div className="mt-4 flex min-h-28 items-center justify-center border border-dashed border-forest/25 bg-sage/5 px-4 text-center"><p className="text-xs leading-5 text-charcoal/55">Dimensions not provided<br /><span className="font-mono text-[10px] uppercase tracking-[.12em] text-charcoal/35">{property.plotShape || 'Shape unavailable'}</span></p></div>}
    <p className="mt-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[.1em] text-charcoal/45"><span>Total area</span><span className="text-charcoal/70">{property.plotArea.toLocaleString()} {property.areaUnit}</span></p>
  </div>
}
