import { ArrowUpRight, Clock } from 'lucide-react';
import { useStudio } from '../../contexts/StudioContext';
import type { Service } from '../../types/database';
import { formatCurrency, formatDuration } from '../../utils/format';
import { serviceImageFor } from '../../utils/images';

interface ServicesProps {
  onBook: (service?: Service) => void;
}

export default function Services({ onBook }: ServicesProps) {
  const { activeServices, loading } = useStudio();

  return (
    <section id="services" className="relative py-20 lg:py-28">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ivory-50 to-ivory-100" />
      <div className="container-prose">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <span className="eyebrow">The Menu</span>
            <h2 className="mt-3 font-serif text-[34px] lg:text-[44px] text-graphite-900 leading-[1.05] tracking-editorial text-balance">
              Beauty looks composed
              <span className="italic font-light text-mauve-400"> like couture</span>.
            </h2>
            <p className="mt-4 text-graphite-500 text-[14.5px] leading-relaxed max-w-xl">
              Every makeup service begins with a quiet consultation and ends with a finish made for
              both the camera and the way you actually live in your skin.
            </p>
          </div>
          <div className="hidden lg:flex items-center gap-2 text-[12px] text-graphite-400">
            <span className="h-px w-10 bg-graphite-300" />
            <span className="uppercase tracking-[0.24em]">Refreshed seasonally</span>
          </div>
        </div>

        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="card-luxe overflow-hidden">
                <div className="h-52 shimmer-bg animate-shimmer" />
                <div className="p-6 space-y-3">
                  <div className="h-4 w-2/3 shimmer-bg animate-shimmer rounded" />
                  <div className="h-3 w-full shimmer-bg animate-shimmer rounded" />
                  <div className="h-3 w-1/2 shimmer-bg animate-shimmer rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : activeServices.length === 0 ? (
          <div className="card-luxe py-20 text-center px-8">
            <p className="font-serif text-2xl text-graphite-900">The menu is being refreshed.</p>
            <p className="mt-2 text-graphite-500 text-sm">New makeup services will be available shortly.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {activeServices.map((service, idx) => (
              <article
                key={service.id}
                className="group relative card-luxe overflow-hidden flex flex-col transition-all duration-500 hover:-translate-y-1 hover:shadow-card"
              >
                {/* index */}
                <span className="absolute top-3 right-3 z-10 text-[10px] tracking-[0.24em] uppercase text-ivory-50/80 font-mono">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={serviceImageFor(service.name)}
                    alt={service.name}
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1400ms] ease-out group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-graphite-900/65 via-graphite-900/15 to-transparent" />
                  <div className="absolute top-3 left-3 chip bg-white/85 backdrop-blur text-mauve-500 border-white/60">
                    <Clock className="h-3 w-3" />
                    {formatDuration(service.duration_minutes)}
                  </div>
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-ivory-50 gap-3">
                    <h3 className="font-serif text-[22px] leading-tight pr-3 tracking-editorial">{service.name}</h3>
                    <span className="font-serif text-[22px] tracking-editorial">{formatCurrency(service.price)}</span>
                  </div>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <p className="text-[13.5px] text-graphite-500 leading-relaxed line-clamp-3">
                    {service.description || 'A refined, made-to-measure makeup experience tailored to you.'}
                  </p>
                  <div className="mt-5 pt-4 border-t border-ivory-200 flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-[0.28em] text-mauve-400">Personalized session</span>
                    <button
                      onClick={() => onBook(service)}
                      className="inline-flex items-center gap-1.5 text-[13px] text-graphite-900 hover:text-mauve-500 transition-colors font-medium group/btn"
                    >
                      Book
                      <span className="grid h-7 w-7 place-items-center rounded-full border border-graphite-200 group-hover/btn:bg-graphite-900 group-hover/btn:border-graphite-900 group-hover/btn:text-ivory-50 transition-all">
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
                      </span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
