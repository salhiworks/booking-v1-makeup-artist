import { Mail, MessageSquare, Phone, User } from 'lucide-react';

export interface BookingDetails {
  full_name: string;
  email: string;
  phone: string;
  notes: string;
}

interface DetailsStepProps {
  details: BookingDetails;
  onChange: (next: BookingDetails) => void;
  errors: Partial<Record<keyof BookingDetails, string>>;
}

export default function DetailsStep({ details, onChange, errors }: DetailsStepProps) {
  const update =
    (key: keyof BookingDetails) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange({ ...details, [key]: e.target.value });

  return (
    <div className="grid sm:grid-cols-2 gap-3">
      <Field id="booking-full-name" label="Full name" icon={User} error={errors.full_name}>
        <input
          id="booking-full-name"
          type="text"
          value={details.full_name}
          onChange={update('full_name')}
          placeholder="Your full name"
          className="input pl-9"
          autoComplete="name"
        />
      </Field>
      <Field id="booking-email" label="Email" icon={Mail} error={errors.email}>
        <input
          id="booking-email"
          type="email"
          value={details.email}
          onChange={update('email')}
          placeholder="you@example.com"
          className="input pl-9"
          autoComplete="email"
        />
      </Field>
      <Field id="booking-phone" label="Phone" icon={Phone} error={errors.phone}>
        <input
          id="booking-phone"
          type="tel"
          value={details.phone}
          onChange={update('phone')}
          placeholder="+1 (555) 555-5555"
          className="input pl-9"
          autoComplete="tel"
        />
      </Field>
      <Field id="booking-notes" label="Notes (optional)" icon={MessageSquare} error={errors.notes} fullRow>
        <textarea
          id="booking-notes"
          value={details.notes}
          onChange={update('notes')}
          rows={3}
          placeholder="Inspiration, skin sensitivities, occasion details..."
          className="input pl-9 pt-2.5 resize-none"
        />
      </Field>
    </div>
  );
}

function Field({
  id,
  label,
  icon: Icon,
  children,
  error,
  fullRow,
}: {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  error?: string;
  fullRow?: boolean;
}) {
  return (
    <div className={fullRow ? 'sm:col-span-2' : ''}>
      <label htmlFor={id} className="block text-[10px] uppercase tracking-[0.28em] text-mauve-400 font-medium mb-1.5">
        {label}
      </label>
      <div className="relative">
        <div className="absolute top-3 left-3 text-graphite-400">
          <Icon className="h-3.5 w-3.5" />
        </div>
        {children}
      </div>
      {error && <p className="mt-1.5 text-[11.5px] text-rose-500">{error}</p>}
    </div>
  );
}
