import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowUpRight, ShieldCheck } from 'lucide-react'

export default function NotFoundPage() {
  return (
    <section className="flex min-h-[70vh] items-center justify-center bg-cream px-5 py-16 sm:px-8 lg:py-24">
      <div className="grid w-full max-w-[900px] gap-10 border border-forest/15 bg-ivory p-7 sm:p-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:p-14">
        <div className="flex size-24 items-center justify-center border border-forest/20 bg-forest text-ivory sm:size-32">
          <ShieldCheck size={48} strokeWidth={1.3} />
        </div>
        <div>
          <p className="eyebrow text-sage-dark">404 / Page not found</p>
          <h1 className="mt-4 font-serif text-5xl leading-[0.95] tracking-[-0.05em] text-forest sm:text-6xl">This path leads nowhere yet.</h1>
          <p className="mt-6 max-w-lg text-sm leading-7 text-charcoal/60">The page you are looking for is not part of the LANDTRUST demonstration index. Return home to continue exploring sample properties.</p>
          <Link to="/" className="button button-dark mt-8">Back to Home <ArrowUpRight size={16} /></Link>
          <Link to="/explore" className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-forest transition-colors hover:text-sage-dark"><ArrowLeft size={15} /> Explore properties</Link>
        </div>
      </div>
    </section>
  )
}
