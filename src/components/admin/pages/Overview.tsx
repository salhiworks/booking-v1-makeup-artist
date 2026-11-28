import { ArrowRight, CalendarCheck, CalendarClock, CheckCircle2, Loader2, Sparkles, TrendingUp } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../../lib/supabase';
import type { Appointment } from '../../../types/database';
import { formatCurrency, safeFormat, statusTone } from '../../../utils/format';
import PageHeader from '../PageHeader';
import { useStudio } from '../../../contexts/StudioContext';
import { businessToday, dateKey, parseDateKey, resolveTimeZone } from '../../../utils/businessTime';

export default function Overview() {
  const { activeServices, settings } = useStudio();
  // "Today" is the business day; the device date until settings are loaded.
  const zone = settings ? resolveTimeZone(settings) : null;
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      const { data } = await supabase
        .from('appointments')
        .select('*, service:services(*)')
        .order('appointment_date', { ascending: true })
        .order('start_time', { ascending: true });
      if (!active) return;
      if (data) setAppointments(data as Appointment[]);
      setLoading(false);
    };
    load();
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const todayStr = dateKey(zone ? businessToday(zone) : new Date());
    const upcoming = appointments.filter((a) => a.appointment_date >= todayStr && a.status !== 'cancelled');
    const pending = appointments.filter((a) => a.status === 'pending');
    const completed = appointments.filter((a) => a.status === 'completed');
    const confirmedRevenue = appointments
      .filter((a) => a.status === 'confirmed' || a.status === 'completed')
      .reduce((sum, a) => sum + (a.service?.price ?? 0), 0);
    return { upcoming, pending, completed, confirmedRevenue };
  }, [appointments, zone]);

  const upcomingList = useMemo(
    () => stats.upcoming.filter((a) => a.status !== 'cancelled').slice(0, 6),
    [stats.upcoming]
  );

  return (
    <div className="animate-fade-up">
      <PageHeader
        eyebrow="Overview"
        title="Welcome back to the studio."
        description="A calm view of what's coming, what needs attention, and how the atelier is performing."
      />

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3">
        <MetricCard label="Upcoming" value={stats.upcoming.length} icon={CalendarClock} tone="mauve" hint="Future & today" />
        <MetricCard label="Pending" value={stats.pending.length} icon={Sparkles} tone="champagne" hint="Awaiting confirmation" />
        <MetricCard label="Completed" value={stats.completed.length} icon={CheckCircle2} tone="emerald" hint="All-time sessions" />
        <MetricCard label="Active Services" value={activeServices.length} icon={Sparkles} tone="blush" hint="On the public menu" />
      </div>

      <div className="mt-7 grid lg:grid-cols-[1.4fr,1fr] gap-5">
        <section className="rounded-2xl bg-white border border-ivory-200 shadow-soft">
          <div className="px-5 py-4 flex items-center justify-between border-b border-ivory-200">
            <div>
              <p className="font-serif text-[18px] text-graphite-900 tracking-editorial">Upcoming appointments</p>
              <p className="text-[11.5px] text-graphite-500 mt-0.5">Next sessions on the schedule</p>
            </div>
            <Link
              to="/admin/appointments"
              className="text-[11.5px] text-graphite-900 inline-flex items-center gap-1 hover:gap-1.5 transition-all"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {loading ? (
            <div className="p-10 grid place-items-center text-graphite-400">
              <Loader2 className="h-4 w-4 animate-spin" />
            </div>
          ) : upcomingList.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-serif text-[18px] text-graphite-900 tracking-editorial">No upcoming sessions yet.</p>
              <p className="text-[12.5px] text-graphite-400 mt-1">New bookings will appear here as they arrive.</p>
            </div>
          ) : (
            <ul className="divide-y divide-ivory-200">
              {upcomingList.map((a) => {
                const tone = statusTone(a.status);
                return (
                  <li key={a.id} className="px-5 py-3.5 flex items-center gap-4 hover:bg-ivory-50/60 transition">
                    <div className="hidden sm:flex flex-col items-center justify-center min-w-[52px] rounded-xl bg-blush-50 text-mauve-500 py-1.5 border border-blush-100">
                      <span className="text-[9px] uppercase tracking-[0.22em]">{safeFormat(parseDateKey(a.appointment_date), 'MMM')}</span>
                      <span className="font-serif text-[20px] leading-none mt-0.5 tracking-editorial">{safeFormat(parseDateKey(a.appointment_date), 'd')}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-graphite-900 truncate text-[13.5px]">{a.full_name}</p>
                      <p className="text-[11.5px] text-graphite-500 truncate">
                        {a.service?.name || 'Service'} · {a.start_time.slice(0, 5)}
                      </p>
                    </div>
                    <span className={`text-[9.5px] uppercase tracking-[0.22em] px-2 py-1 rounded-full ring-1 ${tone.bg} ${tone.text} ${tone.ring}`}>
                      {tone.label}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="relative rounded-2xl text-ivory-50 shadow-card p-6 flex flex-col justify-between min-h-[260px] overflow-hidden bg-gradient-noir">
          <div className="absolute inset-0 bg-grain opacity-40 mix-blend-overlay" />
          <div className="absolute -top-20 -right-20 h-48 w-48 rounded-full bg-blush-300/20 blur-2xl" />
          <div className="absolute -bottom-16 -left-16 h-40 w-40 rounded-full bg-mauve-400/15 blur-2xl" />
          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/12 backdrop-blur-md px-3 py-1.5 text-[10px] uppercase tracking-[0.28em] border border-white/15">
              <TrendingUp className="h-3 w-3" />
              Confirmed Revenue
            </div>
            <p className="mt-5 font-serif text-[44px] leading-tight tracking-editorial">
              {formatCurrency(stats.confirmedRevenue)}
            </p>
            <p className="mt-1.5 text-ivory-50/80 text-[13px]">From confirmed & completed appointments.</p>
          </div>
          <Link
            to="/admin/services"
            className="relative inline-flex items-center gap-2 self-start text-[12.5px] bg-white/12 hover:bg-white/20 transition rounded-full px-4 py-2 border border-white/15"
          >
            <CalendarCheck className="h-3.5 w-3.5" />
            Manage services
          </Link>
        </section>
      </div>
    </div>
  );
}

function MetricCard({
  label,
  value,
  icon: Icon,
  hint,
  tone,
}: {
  label: string;
  value: number;
  icon: React.ComponentType<{ className?: string }>;
  hint?: string;
  tone: 'mauve' | 'champagne' | 'emerald' | 'blush';
}) {
  const tones: Record<typeof tone, string> = {
    mauve: 'bg-mauve-50 text-mauve-500 ring-mauve-100',
    champagne: 'bg-champagne-50 text-mauve-500 ring-champagne-100',
    emerald: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
    blush: 'bg-blush-50 text-mauve-500 ring-blush-100',
  };
  return (
    <div className="rounded-2xl bg-white border border-ivory-200 p-4 shadow-soft hover:shadow-card transition-all duration-300 hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-[0.28em] text-graphite-400">{label}</p>
          <p className="mt-3 font-serif text-[34px] text-graphite-900 leading-none tracking-editorial">{value}</p>
          {hint && <p className="mt-1.5 text-[11.5px] text-graphite-500">{hint}</p>}
        </div>
        <div className={`grid h-8 w-8 place-items-center rounded-lg ring-1 ${tones[tone]}`}>
          <Icon className="h-4 w-4" />
        </div>
      </div>
    </div>
  );
}
