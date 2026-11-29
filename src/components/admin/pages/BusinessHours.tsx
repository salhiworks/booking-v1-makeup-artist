import { Clock, Loader2, Save } from 'lucide-react';
import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import type { BusinessHour } from '../../../types/database';
import { weekdayLabel } from '../../../utils/availability';
import PageHeader from '../PageHeader';

const DEFAULT_OPEN = '09:00:00';
const DEFAULT_CLOSE = '18:00:00';

function ensureWeekdays(rows: BusinessHour[]): Partial<BusinessHour>[] {
  const map = new Map<number, BusinessHour>();
  rows.forEach((r) => map.set(r.weekday, r));
  return Array.from({ length: 7 }, (_, weekday) => {
    const existing = map.get(weekday);
    return (
      existing ?? {
        weekday,
        is_open: weekday !== 0,
        start_time: DEFAULT_OPEN,
        end_time: DEFAULT_CLOSE,
      }
    );
  });
}

export default function BusinessHoursPage() {
  const [hours, setHours] = useState<Partial<BusinessHour>[]>(ensureWeekdays([]));
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data } = await supabase.from('business_hours').select('*').order('weekday', { ascending: true });
    setHours(ensureWeekdays((data as BusinessHour[]) || []));
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const updateRow = (weekday: number, patch: Partial<BusinessHour>) => {
    setHours((rows) => rows.map((r) => (r.weekday === weekday ? { ...r, ...patch } : r)));
  };

  const save = async () => {
    setError(null);
    setSaving(true);
    try {
      for (const row of hours) {
        const start = (row.start_time ?? DEFAULT_OPEN).length === 5 ? `${row.start_time}:00` : row.start_time;
        const end = (row.end_time ?? DEFAULT_CLOSE).length === 5 ? `${row.end_time}:00` : row.end_time;

        if (row.id) {
          await supabase
            .from('business_hours')
            .update({
              is_open: !!row.is_open,
              start_time: start,
              end_time: end,
            })
            .eq('id', row.id);
        } else {
          await supabase.from('business_hours').insert({
            weekday: row.weekday,
            is_open: !!row.is_open,
            start_time: start,
            end_time: end,
          });
        }
      }
      setSavedAt(new Date());
      await load();
    } catch (e) {
      setError('Could not save business hours. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Business Hours"
        title="Studio schedule"
        description="Set when your atelier opens. These hours drive the available time slots on the public booking page."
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
                Save hours
              </>
            )}
          </button>
        }
      />

      <div className="card-luxe overflow-hidden">
        {loading ? (
          <div className="p-12 grid place-items-center text-graphite-400">
            <Loader2 className="h-4 w-4 animate-spin" />
          </div>
        ) : (
          <div className="divide-y divide-ivory-200">
            {hours.map((row) => (
              <div key={row.weekday} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center gap-3.5">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className="grid h-9 w-9 place-items-center rounded-xl bg-mauve-50 text-mauve-400 ring-1 ring-mauve-100">
                    <Clock className="h-3.5 w-3.5" />
                  </div>
                  <div>
                    <p className="font-medium text-graphite-900 text-[13.5px]">{weekdayLabel(row.weekday ?? 0)}</p>
                    <p className="text-[11.5px] text-graphite-500">{row.is_open ? 'Open' : 'Closed'}</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center gap-3 cursor-pointer">
                  <span className="text-[11.5px] text-graphite-500">Closed</span>
                  <button
                    type="button"
                    onClick={() => updateRow(row.weekday ?? 0, { is_open: !row.is_open })}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition ${
                      row.is_open ? 'bg-graphite-900' : 'bg-ivory-300'
                    }`}
                    aria-pressed={row.is_open}
                  >
                    <span
                      className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${
                        row.is_open ? 'translate-x-5' : 'translate-x-1'
                      }`}
                    />
                  </button>
                  <span className="text-[11.5px] text-graphite-500">Open</span>
                </label>
                <div className="flex items-center gap-2">
                  <TimeInput
                    label={`${weekdayLabel(row.weekday ?? 0)} opening time`}
                    value={(row.start_time ?? DEFAULT_OPEN).slice(0, 5)}
                    onChange={(v) => updateRow(row.weekday ?? 0, { start_time: `${v}:00` })}
                    disabled={!row.is_open}
                  />
                  <span className="text-graphite-300">—</span>
                  <TimeInput
                    label={`${weekdayLabel(row.weekday ?? 0)} closing time`}
                    value={(row.end_time ?? DEFAULT_CLOSE).slice(0, 5)}
                    onChange={(v) => updateRow(row.weekday ?? 0, { end_time: `${v}:00` })}
                    disabled={!row.is_open}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {error && <p className="mt-4 text-[13px] text-rose-600">{error}</p>}
      {savedAt && (
        <p className="mt-4 text-[11.5px] text-emerald-600">Saved · {savedAt.toLocaleTimeString()}</p>
      )}
    </div>
  );
}

function TimeInput({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
}) {
  return (
    <input
      type="time"
      aria-label={label}
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className={`rounded-xl border px-3 py-1.5 text-[13px] transition focus:outline-none focus:ring-4 focus:ring-graphite-100/60 ${
        disabled
          ? 'bg-ivory-100 border-ivory-200 text-graphite-300 cursor-not-allowed'
          : 'bg-white border-ivory-300 text-graphite-900 hover:border-graphite-300'
      }`}
    />
  );
}
