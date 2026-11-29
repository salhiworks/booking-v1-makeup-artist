import { Building2, Clock, Globe, Loader2, Mail, MapPin, Phone, Save, Timer } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import { useStudio } from '../../../contexts/StudioContext';
import type { BusinessSettings } from '../../../types/database';
import PageHeader from '../PageHeader';
import { DEFAULT_TIME_ZONE, timeZoneOptions } from '../../../utils/businessTime';

interface FormState {
  business_name: string;
  business_email: string;
  business_phone: string;
  business_address: string;
  slot_interval_minutes: string;
  booking_notice_hours: string;
  time_zone: string;
}

const TZ_REMINDER_KEY = 'bookingV1:tzReminderDismissed';

const empty: FormState = {
  business_name: '',
  business_email: '',
  business_phone: '',
  business_address: '',
  slot_interval_minutes: '30',
  booking_notice_hours: '2',
  time_zone: DEFAULT_TIME_ZONE,
};

export default function BusinessSettingsPage() {
  const uid = useId();
  const { refresh } = useStudio();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [form, setForm] = useState<FormState>(empty);
  const [existing, setExisting] = useState<BusinessSettings | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tzReminderDismissed, setTzReminderDismissed] = useState(() => {
    try {
      return localStorage.getItem(TZ_REMINDER_KEY) === '1';
    } catch {
      return false;
    }
  });
  // The saved time zone (no row yet = the default the booking flow uses).
  const savedTimeZone = existing ? existing.time_zone ?? null : DEFAULT_TIME_ZONE;

  const dismissTzReminder = () => {
    setTzReminderDismissed(true);
    try {
      localStorage.setItem(TZ_REMINDER_KEY, '1');
    } catch {
      // Storage unavailable: hidden for this visit only.
    }
  };

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('business_settings').select('*').limit(1).maybeSingle();
    if (data) {
      const s = data as BusinessSettings;
      setExisting(s);
      setForm({
        business_name: s.business_name ?? '',
        business_email: s.business_email ?? '',
        business_phone: s.business_phone ?? '',
        business_address: s.business_address ?? '',
        slot_interval_minutes: String(s.slot_interval_minutes ?? 30),
        booking_notice_hours: String(s.booking_notice_hours ?? 2),
        time_zone: s.time_zone ?? DEFAULT_TIME_ZONE,
      });
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const update =
    (k: keyof FormState) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
      setForm((prev) => ({ ...prev, [k]: e.target.value }));
    };

  const save = async () => {
    setError(null);
    const interval = Number(form.slot_interval_minutes);
    const notice = Number(form.booking_notice_hours);
    if (!Number.isFinite(interval) || interval <= 0) {
      setError('Slot interval must be greater than 0.');
      return;
    }
    if (!Number.isFinite(notice) || notice < 0) {
      setError('Booking notice must be 0 or higher.');
      return;
    }
    setSaving(true);
    const payload = {
      business_name: form.business_name.trim(),
      business_email: form.business_email.trim(),
      business_phone: form.business_phone.trim(),
      business_address: form.business_address.trim(),
      slot_interval_minutes: interval,
      booking_notice_hours: notice,
      time_zone: form.time_zone.trim() || DEFAULT_TIME_ZONE,
    };
    let result;
    if (existing) {
      result = await supabase.from('business_settings').update(payload).eq('id', existing.id);
    } else {
      result = await supabase.from('business_settings').insert(payload);
    }
    setSaving(false);
    if (result.error) {
      setError(result.error.message);
      return;
    }
    setSavedAt(new Date());
    await load();
    await refresh();
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Business Settings"
        title="Studio identity & booking rules"
        description="These details power your public website, footer, and booking availability."
        actions={
          <button onClick={save} disabled={saving || loading} className="btn-primary">
            {saving ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-3.5 w-3.5" />
                Save changes
              </>
            )}
          </button>
        }
      />

      {loading ? (
        <div className="card-luxe p-12 grid place-items-center text-graphite-400">
          <Loader2 className="h-4 w-4 animate-spin" />
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-5">
          <div className="card-luxe p-5">
            <p className="font-serif text-[18px] text-graphite-900 tracking-editorial">Studio information</p>
            <p className="text-[12.5px] text-graphite-500 mt-1">Shown across the public site and footer.</p>
            <div className="mt-4 space-y-3.5">
              <IconField icon={Building2} label="Studio Name" htmlFor={`${uid}-name`}>
                <input id={`${uid}-name`} className="input pl-9" value={form.business_name} onChange={update('business_name')} placeholder="Maison Lumière" />
              </IconField>
              <IconField icon={Mail} label="Studio Email" htmlFor={`${uid}-email`}>
                <input
                  id={`${uid}-email`}
                  type="email"
                  className="input pl-9"
                  value={form.business_email}
                  onChange={update('business_email')}
                  placeholder="hello@studio.com"
                />
              </IconField>
              <IconField icon={Phone} label="Studio Phone" htmlFor={`${uid}-phone`}>
                <input
                  id={`${uid}-phone`}
                  type="tel"
                  className="input pl-9"
                  value={form.business_phone}
                  onChange={update('business_phone')}
                  placeholder="+1 (555) 555-5555"
                />
              </IconField>
              <IconField icon={MapPin} label="Studio Address" htmlFor={`${uid}-address`}>
                <textarea
                  id={`${uid}-address`}
                  className="input pl-9 resize-none"
                  rows={3}
                  value={form.business_address}
                  onChange={update('business_address')}
                  placeholder="123 Champagne Lane, Suite 4, Beverly Hills, CA"
                />
              </IconField>
            </div>
          </div>

          <div className="card-luxe p-5">
            <p className="font-serif text-[18px] text-graphite-900 tracking-editorial">Booking rules</p>
            <p className="text-[12.5px] text-graphite-500 mt-1">Control how time slots are generated on the public site.</p>
            <div className="mt-4 space-y-3.5">
              <IconField icon={Clock} label="Slot Interval (minutes)" htmlFor={`${uid}-slot`}>
                <input
                  id={`${uid}-slot`}
                  type="number"
                  inputMode="numeric"
                  className="input pl-9"
                  value={form.slot_interval_minutes}
                  onChange={update('slot_interval_minutes')}
                />
              </IconField>
              <IconField icon={Timer} label="Booking Notice (hours)" htmlFor={`${uid}-notice`}>
                <input
                  id={`${uid}-notice`}
                  type="number"
                  inputMode="numeric"
                  className="input pl-9"
                  value={form.booking_notice_hours}
                  onChange={update('booking_notice_hours')}
                />
              </IconField>
              <IconField icon={Globe} label="Time Zone" htmlFor={`${uid}-tz`}>
                <select id={`${uid}-tz`} className="input pl-9" value={form.time_zone} onChange={update('time_zone')}>
                  {timeZoneOptions(form.time_zone).map((tz) => (
                    <option key={tz} value={tz}>
                      {tz}
                    </option>
                  ))}
                </select>
              </IconField>
              <p className="text-[11.5px] text-graphite-500">Bookings, availability and booking notice use this time zone.</p>
              {savedTimeZone === DEFAULT_TIME_ZONE && !tzReminderDismissed && (
                <p className="text-[11.5px] text-graphite-500">
                  Is this your business's time zone? The sample setup uses {DEFAULT_TIME_ZONE}. Choose yours so
                  available times and booking notice are right.{' '}
                  <button
                    type="button"
                    onClick={dismissTzReminder}
                    className="font-medium text-graphite-900 underline underline-offset-2 hover:text-graphite-700"
                  >
                    It's correct
                  </button>
                </p>
              )}
            </div>
            <div className="mt-5 rounded-2xl bg-gradient-to-br from-blush-50/70 to-champagne-50/70 border border-blush-100/80 p-4">
              <p className="font-serif text-[16px] text-graphite-900 tracking-editorial">How this affects bookings</p>
              <ul className="mt-2.5 text-[12.5px] text-graphite-600 space-y-1.5">
                <li>• Slots are generated every <span className="font-medium text-graphite-900">{form.slot_interval_minutes || '—'} minutes</span> within your studio hours.</li>
                <li>• New appointments require at least <span className="font-medium text-graphite-900">{form.booking_notice_hours || '—'} hours</span> notice.</li>
                <li>• Each service duration determines how many slots are filled per booking.</li>
              </ul>
            </div>
            {error && (
              <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-[13px] px-3.5 py-2.5">
                {error}
              </div>
            )}
            {savedAt && (
              <p role="status" className="mt-3 text-[11.5px] text-emerald-600">Saved · {savedAt.toLocaleTimeString()}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function IconField({
  icon: Icon,
  label,
  htmlFor,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="block text-[10px] uppercase tracking-[0.28em] text-mauve-400 font-medium mb-1.5">
        {label}
      </label>
      <div className="relative">
        <Icon className="absolute top-3 left-3 h-3.5 w-3.5 text-graphite-400" />
        {children}
      </div>
    </div>
  );
}
