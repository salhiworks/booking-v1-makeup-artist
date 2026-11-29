import { Calendar, Loader2, Lock, Plus, Trash2 } from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import type { BlockedDate } from '../../../types/database';
import { safeFormat, toIsoDate } from '../../../utils/format';
import PageHeader from '../PageHeader';
import { useStudio } from '../../../contexts/StudioContext';
import { businessToday, parseDateKey, resolveTimeZone } from '../../../utils/businessTime';

export default function BlockedDatesPage() {
  const uid = useId();
  const { settings } = useStudio();
  // "Today" is the business day; the device date until settings are loaded.
  const zone = settings ? resolveTimeZone(settings) : null;
  const todayKey = toIsoDate(zone ? businessToday(zone) : new Date());
  const [blocked, setBlocked] = useState<BlockedDate[]>([]);
  const [date, setDate] = useState<string>(todayKey);
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('blocked_dates').select('*').order('blocked_date', { ascending: true });
    setBlocked((data as BlockedDate[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const add = async () => {
    setError(null);
    if (!date) {
      setError('Please choose a date.');
      return;
    }
    setSaving(true);
    const { error: err } = await supabase.from('blocked_dates').insert({
      blocked_date: date,
      reason: reason.trim() || null,
    });
    setSaving(false);
    if (err) {
      setError(err.message);
      return;
    }
    setReason('');
    await load();
  };

  const remove = async (id: string) => {
    await supabase.from('blocked_dates').delete().eq('id', id);
    setBlocked((rows) => rows.filter((r) => r.id !== id));
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Blocked Dates"
        title="Time away from the studio"
        description="Block dates the atelier is closed — holidays, off-site events, or rest days. These dates won't be bookable."
      />

      <div className="grid lg:grid-cols-[1fr,1.4fr] gap-5">
        <section className="card-luxe p-5">
          <p className="font-serif text-[18px] text-graphite-900 tracking-editorial">Block a new date</p>
          <p className="text-[12.5px] text-graphite-500 mt-1">Add the date and an optional reason for your reference.</p>
          <div className="mt-4 space-y-3.5">
            <div>
              <label htmlFor={`${uid}-date`} className="block text-[10px] uppercase tracking-[0.28em] text-mauve-400 font-medium mb-1.5">Date</label>
              <input
                id={`${uid}-date`}
                type="date"
                value={date}
                min={todayKey}
                onChange={(e) => setDate(e.target.value)}
                className="input"
              />
            </div>
            <div>
              <label htmlFor={`${uid}-reason`} className="block text-[10px] uppercase tracking-[0.28em] text-mauve-400 font-medium mb-1.5">
                Reason (optional)
              </label>
              <input
                id={`${uid}-reason`}
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Studio closed for holiday"
                className="input"
              />
            </div>
            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-[13px] px-3.5 py-2.5">
                {error}
              </div>
            )}
            <button onClick={add} disabled={saving} className="btn-primary w-full">
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />}
              Block date
            </button>
          </div>
        </section>

        <section className="card-luxe overflow-hidden">
          <div className="px-5 py-4 border-b border-ivory-200">
            <p className="font-serif text-[18px] text-graphite-900 tracking-editorial">Blocked dates</p>
            <p className="text-[12.5px] text-graphite-500 mt-0.5">Dates currently unavailable for bookings.</p>
          </div>
          {loading ? (
            <div className="p-10 grid place-items-center text-graphite-400">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          ) : blocked.length === 0 ? (
            <div className="p-12 text-center">
              <Lock className="h-6 w-6 text-mauve-300 mx-auto" />
              <p className="mt-2 font-serif text-[18px] text-graphite-900 tracking-editorial">No blocked dates</p>
              <p className="text-[13px] text-graphite-500">Everything is open for booking.</p>
            </div>
          ) : (
            <ul className="divide-y divide-ivory-200">
              {blocked.map((b) => (
                <li key={b.id} className="px-5 py-3.5 flex items-center gap-4 hover:bg-ivory-50/60 transition">
                  <div className="flex flex-col items-center justify-center min-w-[52px] rounded-xl bg-blush-50 text-mauve-500 py-1.5 border border-blush-100">
                    <span className="text-[9px] uppercase tracking-[0.22em]">
                      {safeFormat(parseDateKey(b.blocked_date), 'MMM')}
                    </span>
                    <span className="font-serif text-[20px] leading-none mt-0.5 tracking-editorial">
                      {safeFormat(parseDateKey(b.blocked_date), 'd')}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-graphite-900 font-medium text-[13.5px]">
                      {safeFormat(parseDateKey(b.blocked_date), 'EEEE, MMMM d, yyyy')}
                    </p>
                    <p className="text-[11.5px] text-graphite-500 truncate">{b.reason || 'Studio closed'}</p>
                  </div>
                  <button
                    onClick={() => remove(b.id)}
                    className="inline-flex items-center gap-1.5 text-[11.5px] text-graphite-500 hover:text-rose-600 transition"
                  >
                    <Trash2 className="h-3 w-3" />
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <p className="mt-5 text-[11.5px] text-graphite-400 flex items-center gap-2">
        <Calendar className="h-3 w-3" />
        Blocked dates immediately become unavailable on the public booking calendar.
      </p>
    </div>
  );
}
