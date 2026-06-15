import { Check, Clock } from 'lucide-react';
import type { Service } from '../../../types/database';
import { formatCurrency, formatDuration } from '../../../utils/format';
import { serviceImageFor } from '../../../utils/images';

interface ServiceStepProps {
  services: Service[];
  selectedId: string | null;
  onSelect: (s: Service) => void;
  loading: boolean;
}

export default function ServiceStep({ services, selectedId, onSelect, loading }: ServiceStepProps) {
  if (loading) {
    return (
      <div className="grid sm:grid-cols-2 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 rounded-2xl shimmer-bg animate-shimmer" />
        ))}
      </div>
    );
  }

  if (!services.length) {
    return (
      <div className="text-center py-12 text-graphite-500">
        <p>No services are currently available. Please check back soon.</p>
      </div>
    );
  }

  return (
    <div className="grid sm:grid-cols-2 gap-3">
      {services.map((s) => {
        const isSelected = selectedId === s.id;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => onSelect(s)}
            className={`group relative text-left rounded-2xl border transition-all duration-300 overflow-hidden ${
              isSelected
                ? 'border-graphite-900 bg-white shadow-card -translate-y-0.5 ring-2 ring-graphite-900/5'
                : 'border-ivory-200 bg-white hover:border-graphite-300 hover:shadow-soft hover:-translate-y-0.5'
            }`}
          >
            <div className="flex">
              <div className="relative w-28 sm:w-32 shrink-0 overflow-hidden">
                <img
                  src={serviceImageFor(s.name)}
                  alt={s.name}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/10" />
              </div>
              <div className="flex-1 p-3.5 pr-4 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="font-serif text-[16.5px] text-graphite-900 leading-tight truncate tracking-editorial">{s.name}</h3>
                    <p className="mt-1 text-[11.5px] text-graphite-500 line-clamp-2 leading-relaxed">
                      {s.description || 'A tailored makeup service.'}
                    </p>
                  </div>
                  <div
                    className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-all ${
                      isSelected
                        ? 'bg-graphite-900 border-graphite-900 text-ivory-50'
                        : 'border-ivory-300 bg-white text-transparent group-hover:border-graphite-300'
                    }`}
                  >
                    <Check className="h-3 w-3" />
                  </div>
                </div>
                <div className="mt-2.5 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-mauve-400">
                    <Clock className="h-2.5 w-2.5" />
                    {formatDuration(s.duration_minutes)}
                  </span>
                  <span className="font-serif text-[17px] text-graphite-900 tracking-editorial">{formatCurrency(s.price)}</span>
                </div>
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
