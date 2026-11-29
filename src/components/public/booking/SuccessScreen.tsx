import { Calendar, CheckCircle2, Clock, Mail, Phone, Sparkles, User } from 'lucide-react';
import type { Service, TimeSlot } from '../../../types/database';
import { formatCurrency, formatDuration, safeFormat } from '../../../utils/format';
import type { BookingDetails } from './DetailsStep';
import { IMAGES } from '../../../utils/images';

interface SuccessScreenProps {
  service: Service;
  date: Date;
  slot: TimeSlot;
  details: BookingDetails;
  onAnother: () => void;
}

export default function SuccessScreen({ service, date, slot, details, onAnother }: SuccessScreenProps) {
  return (
    <div role="status" className="grid lg:grid-cols-[1.05fr,1fr] gap-6 items-stretch">
      <div className="relative rounded-3xl overflow-hidden shadow-ring min-h-[400px] ring-1 ring-graphite-900/5">
        <img
          src={IMAGES.bookingAccent}
          alt="Premium makeup palette"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-graphite-900/75 via-graphite-900/40 to-transparent" />
        <div className="relative p-7 lg:p-9 h-full flex flex-col justify-between text-ivory-50">
          <div className="inline-flex items-center gap-2 self-start rounded-full bg-white/12 backdrop-blur-md px-3 py-1.5 text-[10px] uppercase tracking-[0.32em] border border-white/15">
            <Sparkles className="h-3 w-3" />
            Request Received
          </div>
          <div>
            <p className="font-serif text-[36px] lg:text-[44px] leading-[1.04] tracking-editorial text-balance">
              Request received,
              <br />
              <span className="italic font-light">{details.full_name.split(' ')[0] || 'beautiful'}.</span>
            </p>
            <p className="mt-3 max-w-sm text-ivory-50/80 text-[13.5px] leading-relaxed">
              Your appointment request is pending. We'll be in touch shortly to confirm and share any
              pre-session preparation notes.
            </p>
          </div>
        </div>
      </div>

      <div className="card-luxe p-6 lg:p-7 flex flex-col">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100">
            <CheckCircle2 className="h-4 w-4" />
          </div>
          <p className="font-serif text-[22px] text-graphite-900 tracking-editorial">Appointment summary</p>
        </div>

        <dl className="mt-5 space-y-4 text-[13.5px]">
          <Row icon={Sparkles} label="Service">
            <div className="flex items-center justify-between gap-3">
              <span className="font-medium text-graphite-900">{service.name}</span>
              <span className="text-graphite-500">{formatCurrency(service.price)}</span>
            </div>
          </Row>
          <Row icon={Calendar} label="Date">
            <span className="text-graphite-900">{safeFormat(date, 'EEEE, MMMM d, yyyy')}</span>
          </Row>
          <Row icon={Clock} label="Time">
            <span className="text-graphite-900">
              {slot.label} · {formatDuration(service.duration_minutes)}
            </span>
          </Row>
          <Row icon={User} label="Name">
            <span className="text-graphite-900">{details.full_name}</span>
          </Row>
          <Row icon={Mail} label="Email">
            <span className="text-graphite-900">{details.email}</span>
          </Row>
          <Row icon={Phone} label="Phone">
            <span className="text-graphite-900">{details.phone}</span>
          </Row>
          {details.notes && (
            <Row icon={Sparkles} label="Notes">
              <span className="text-graphite-600 whitespace-pre-line">{details.notes}</span>
            </Row>
          )}
        </dl>

        <div className="mt-6 pt-5 border-t border-ivory-200 flex items-center justify-between gap-3">
          <p className="text-[11.5px] text-graphite-400 max-w-[15rem] leading-relaxed">
            We'll email you once your appointment is confirmed.
          </p>
          <button onClick={onAnother} className="btn-ghost">
            Book another session
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-mauve-50 text-mauve-400">
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-[9.5px] uppercase tracking-[0.28em] text-mauve-400">{label}</p>
        <div className="mt-0.5">{children}</div>
      </div>
    </div>
  );
}
