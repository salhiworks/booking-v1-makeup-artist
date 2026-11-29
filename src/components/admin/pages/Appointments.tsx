import { Calendar, ChevronDown, Loader2, Mail, MessageSquare, Phone, Search, Sparkles, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { supabase } from '../../../lib/supabase';
import type { Appointment, AppointmentStatus } from '../../../types/database';
import { formatCurrency, safeFormat, statusTone } from '../../../utils/format';
import PageHeader from '../PageHeader';
import { parseDateKey } from '../../../utils/businessTime';

const STATUSES: { value: AppointmentStatus | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export default function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<AppointmentStatus | 'all'>('all');
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('appointments')
      .select('*, service:services(*)')
      .order('appointment_date', { ascending: false })
      .order('start_time', { ascending: false });
    if (error) {
      // eslint-disable-next-line no-console
      console.error(error);
    }
    setAppointments((data as Appointment[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => {
    return appointments.filter((a) => {
      if (filter !== 'all' && a.status !== filter) return false;
      if (query) {
        const q = query.toLowerCase();
        const hay = `${a.full_name} ${a.email} ${a.phone} ${a.service?.name ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [appointments, filter, query]);

  const updateStatus = async (id: string, status: AppointmentStatus) => {
    setUpdatingId(id);
    setActionError(null);
    const { error } = await supabase.from('appointments').update({ status }).eq('id', id);
    if (!error) {
      setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
    } else {
      // The status stays as it was; an overlap with another booking is refused by the database.
      setActionError(error.code === '23P01' ? 'This time overlaps another booking.' : error.message || 'Could not update the status.');
    }
    setUpdatingId(null);
  };

  const active = activeId ? appointments.find((a) => a.id === activeId) ?? null : null;

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Appointments"
        title="Manage every booking"
        description="Confirm, complete, or cancel client appointments. Filter and search to find anything quickly."
      />

      {actionError && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-[13px] px-3.5 py-2.5">
          {actionError}
        </div>
      )}

      <div className="rounded-2xl bg-white border border-ivory-200 shadow-soft overflow-hidden">
        <div className="px-4 py-3 border-b border-ivory-200 flex flex-col lg:flex-row lg:items-center gap-3 lg:justify-between">
          <div className="flex flex-wrap gap-1 p-1 bg-ivory-100/80 rounded-full w-fit">
            {STATUSES.map((s) => (
              <button
                key={s.value}
                onClick={() => setFilter(s.value)}
                className={`px-3 py-1.5 text-[11.5px] rounded-full transition-all ${
                  filter === s.value
                    ? 'bg-white text-graphite-900 shadow-soft font-medium'
                    : 'text-graphite-500 hover:text-graphite-900'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="relative w-full lg:w-72">
            <Search className="absolute top-2.5 left-3 h-3.5 w-3.5 text-graphite-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, email, service..."
              className="input pl-9 py-2"
            />
          </div>
        </div>

        {loading ? (
          <div className="p-12 grid place-items-center text-graphite-400">
            <Loader2 className="h-4 w-4 animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-14 text-center">
            <p className="font-serif text-[19px] text-graphite-900 tracking-editorial">No appointments to show.</p>
            <p className="text-[12.5px] text-graphite-400 mt-1">Adjust your filters or wait for new bookings to arrive.</p>
          </div>
        ) : (
          <>
            {/* desktop table */}
            <div className="hidden lg:block">
              <table className="w-full">
                <thead className="bg-ivory-50/50">
                  <tr className="text-left text-[9.5px] uppercase tracking-[0.24em] text-graphite-400">
                    <th className="px-5 py-3 font-medium">Client</th>
                    <th className="px-5 py-3 font-medium">Service</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium">Time</th>
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-200 text-[13px]">
                  {filtered.map((a) => {
                    const tone = statusTone(a.status);
                    return (
                      <tr
                        key={a.id}
                        className="hover:bg-ivory-50/60 transition cursor-pointer"
                        onClick={() => setActiveId(a.id)}
                      >
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-graphite-900">{a.full_name}</p>
                          <p className="text-[11.5px] text-graphite-500 truncate">{a.email}</p>
                        </td>
                        <td className="px-5 py-3.5">
                          <p className="text-graphite-900">{a.service?.name || '—'}</p>
                          {a.service && <p className="text-[11.5px] text-graphite-500">{formatCurrency(a.service.price)}</p>}
                        </td>
                        <td className="px-5 py-3.5 text-graphite-900">
                          {safeFormat(parseDateKey(a.appointment_date), 'MMM d, yyyy')}
                        </td>
                        <td className="px-5 py-3.5 text-graphite-900">{a.start_time.slice(0, 5)}</td>
                        <td className="px-5 py-3.5">
                          <span className={`inline-flex items-center text-[9.5px] uppercase tracking-[0.22em] px-2 py-1 rounded-full ring-1 ${tone.bg} ${tone.text} ${tone.ring}`}>
                            {tone.label}
                          </span>
                        </td>
                        <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                          <StatusSelect
                            value={a.status}
                            onChange={(s) => updateStatus(a.id, s)}
                            loading={updatingId === a.id}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* mobile cards */}
            <div className="lg:hidden divide-y divide-ivory-200">
              {filtered.map((a) => {
                const tone = statusTone(a.status);
                return (
                  <div key={a.id} className="p-4" onClick={() => setActiveId(a.id)}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-medium text-graphite-900 text-[14px] truncate">{a.full_name}</p>
                        <p className="text-[11.5px] text-graphite-500">{a.service?.name || '—'}</p>
                      </div>
                      <span className={`text-[9.5px] uppercase tracking-[0.22em] px-2 py-1 rounded-full ring-1 shrink-0 ${tone.bg} ${tone.text} ${tone.ring}`}>
                        {tone.label}
                      </span>
                    </div>
                    <p className="mt-2 text-[12.5px] text-graphite-600">
                      {safeFormat(parseDateKey(a.appointment_date), 'MMM d, yyyy')} · {a.start_time.slice(0, 5)}
                    </p>
                    <div className="mt-2.5" onClick={(e) => e.stopPropagation()}>
                      <StatusSelect value={a.status} onChange={(s) => updateStatus(a.id, s)} loading={updatingId === a.id} />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* drawer */}
      {active && (
        <div className="fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-graphite-900/40 backdrop-blur-sm animate-fade-in" onClick={() => setActiveId(null)} />
          <div className="relative ml-auto w-full max-w-md bg-white shadow-2xl h-full overflow-y-auto animate-fade-up flex flex-col">
            <div className="px-6 py-5 border-b border-ivory-200 flex items-center justify-between">
              <div>
                <p className="eyebrow"><Sparkles className="h-3 w-3" /> Appointment</p>
                <p className="font-serif text-[22px] text-graphite-900 mt-1 tracking-editorial">{active.full_name}</p>
              </div>
              <button onClick={() => setActiveId(null)} className="p-2 rounded-full hover:bg-ivory-100" aria-label="Close">
                <X className="h-3.5 w-3.5 text-graphite-500" />
              </button>
            </div>
            <div className="p-6 space-y-4 flex-1">
              <DrawerRow icon={Calendar} label="Date">
                {safeFormat(parseDateKey(active.appointment_date), 'EEEE, MMMM d, yyyy')}
              </DrawerRow>
              <DrawerRow icon={Sparkles} label="Time">
                {active.start_time.slice(0, 5)} — {active.end_time.slice(0, 5)}
              </DrawerRow>
              <DrawerRow icon={Sparkles} label="Service">
                {active.service ? (
                  <>
                    {active.service.name}
                    <span className="block text-[11.5px] text-graphite-500 mt-0.5">
                      {formatCurrency(active.service.price)}
                    </span>
                  </>
                ) : (
                  '—'
                )}
              </DrawerRow>
              <DrawerRow icon={Mail} label="Email">
                <a href={`mailto:${active.email}`} className="hover:text-graphite-900">
                  {active.email}
                </a>
              </DrawerRow>
              <DrawerRow icon={Phone} label="Phone">
                <a href={`tel:${active.phone}`} className="hover:text-graphite-900">
                  {active.phone}
                </a>
              </DrawerRow>
              {active.notes && (
                <DrawerRow icon={MessageSquare} label="Notes">
                  <span className="whitespace-pre-line">{active.notes}</span>
                </DrawerRow>
              )}

              <div className="pt-4 border-t border-ivory-200">
                <p className="text-[10px] uppercase tracking-[0.28em] text-mauve-400 font-medium mb-2.5">
                  Update status
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {(['pending', 'confirmed', 'completed', 'cancelled'] as AppointmentStatus[]).map((s) => {
                    const tone = statusTone(s);
                    const isActive = active.status === s;
                    return (
                      <button
                        key={s}
                        onClick={() => updateStatus(active.id, s)}
                        className={`px-3 py-2 rounded-xl text-[11px] uppercase tracking-[0.18em] font-medium transition-all border ${
                          isActive
                            ? `${tone.bg} ${tone.text} border-transparent ring-1 ${tone.ring}`
                            : 'bg-white text-graphite-600 border-ivory-200 hover:bg-ivory-100'
                        }`}
                      >
                        {tone.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function DrawerRow({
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
      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-mauve-50 text-mauve-400">
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-[0.28em] text-mauve-400">{label}</p>
        <p className="text-[13.5px] text-graphite-900 mt-0.5 break-words">{children}</p>
      </div>
    </div>
  );
}

function StatusSelect({
  value,
  onChange,
  loading,
}: {
  value: AppointmentStatus;
  onChange: (s: AppointmentStatus) => void;
  loading: boolean;
}) {
  const tone = statusTone(value);
  return (
    <div className="inline-flex items-center gap-2">
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin text-graphite-400" />}
      <div className="relative">
        <select
          aria-label="Appointment status"
          value={value}
          onChange={(e) => onChange(e.target.value as AppointmentStatus)}
          className={`appearance-none pr-7 pl-3 py-1.5 rounded-full text-[10px] uppercase tracking-[0.22em] font-medium ring-1 ${tone.bg} ${tone.text} ${tone.ring} focus:outline-none cursor-pointer`}
        >
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-3 w-3 pointer-events-none opacity-70" />
      </div>
    </div>
  );
}
