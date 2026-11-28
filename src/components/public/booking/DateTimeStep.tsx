import { ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { addDays, addMonths, endOfMonth, isSameDay, isSameMonth, startOfDay, startOfMonth, startOfWeek, subMonths } from 'date-fns';
import { useState } from 'react';
import { safeFormat, toIsoDate } from '../../../utils/format';
import type { BlockedDate, BusinessHour, TimeSlot } from '../../../types/database';
import { businessToday } from '../../../utils/businessTime';

/** A message shown instead of the time slots (setup problem or failed load). */
export type Notice = { title: string; detail?: string; onRetry?: () => void };

export function BookingNotice({ title, detail, onRetry }: Notice) {
  return (
    <div className="flex-1 grid place-items-center text-center px-6 py-10 text-graphite-500">
      <div>
        <p className="font-serif text-[18px] text-graphite-900 tracking-editorial">{title}</p>
        {detail && <p className="mt-1 text-[13px] text-graphite-400">{detail}</p>}
        {onRetry && (
          <button type="button" onClick={onRetry} className="btn-ghost mt-4">
            Try again
          </button>
        )}
      </div>
    </div>
  );
}

interface DateTimeStepProps {
  selectedDate: Date | null;
  selectedSlot: TimeSlot | null;
  slots: TimeSlot[];
  onDateChange: (d: Date) => void;
  onSlotChange: (s: TimeSlot) => void;
  loadingSlots: boolean;
  businessHours: BusinessHour[];
  blockedDates: BlockedDate[];
  timeZone: string | null;
  notice: Notice | null;
}

export default function DateTimeStep({
  selectedDate,
  selectedSlot,
  slots,
  onDateChange,
  onSlotChange,
  loadingSlots,
  businessHours,
  blockedDates,
  timeZone,
  notice,
}: DateTimeStepProps) {
  const today = timeZone ? businessToday(timeZone) : startOfDay(new Date());
  const [viewMonth, setViewMonth] = useState<Date>(selectedDate ?? today);

  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(viewMonth);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });

  const cells: Date[] = [];
  let cursor = gridStart;
  for (let i = 0; i < 42; i++) {
    cells.push(cursor);
    cursor = addDays(cursor, 1);
  }

  const blockedSet = new Set(blockedDates.map((b) => b.blocked_date));
  const closedWeekdays = new Set(businessHours.filter((h) => !h.is_open).map((h) => h.weekday));
  const knownWeekdays = new Set(businessHours.map((h) => h.weekday));

  const isUnavailable = (d: Date) => {
    if (d < today) return true;
    if (knownWeekdays.size > 0 && !knownWeekdays.has(d.getDay())) return true;
    if (closedWeekdays.has(d.getDay())) return true;
    if (blockedSet.has(toIsoDate(d))) return true;
    return false;
  };

  return (
    <div className="grid lg:grid-cols-[1.05fr,1fr] gap-5">
      {/* calendar */}
      <div className="rounded-2xl bg-white border border-ivory-200 p-5 shadow-soft">
        <div className="flex items-center justify-between mb-5">
          <button
            type="button"
            onClick={() => setViewMonth((m) => subMonths(m, 1))}
            className="grid h-8 w-8 place-items-center rounded-full border border-ivory-200 text-graphite-700 hover:bg-ivory-100 hover:border-graphite-300 transition"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <div className="text-center">
            <p className="font-serif text-[18px] text-graphite-900 leading-tight tracking-editorial">
              {safeFormat(viewMonth, 'MMMM')}
            </p>
            <p className="text-[10px] uppercase tracking-[0.32em] text-mauve-400">
              {safeFormat(viewMonth, 'yyyy')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setViewMonth((m) => addMonths(m, 1))}
            className="grid h-8 w-8 place-items-center rounded-full border border-ivory-200 text-graphite-700 hover:bg-ivory-100 hover:border-graphite-300 transition"
            aria-label="Next month"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <div key={i} className="text-[9.5px] uppercase tracking-[0.28em] text-graphite-400 py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((d) => {
            const inMonth = isSameMonth(d, viewMonth);
            const unavailable = isUnavailable(d);
            const isSelected = selectedDate ? isSameDay(d, selectedDate) : false;
            const isToday = isSameDay(d, today);
            return (
              <button
                key={d.toISOString()}
                type="button"
                disabled={unavailable}
                onClick={() => onDateChange(d)}
                className={`relative aspect-square rounded-lg text-[13px] transition-all duration-200 ${
                  !inMonth ? 'text-graphite-200' : ''
                } ${
                  unavailable
                    ? 'text-graphite-300 cursor-not-allowed'
                    : isSelected
                    ? 'bg-graphite-900 text-ivory-50 shadow-soft font-medium'
                    : 'text-graphite-700 hover:bg-blush-50'
                }`}
              >
                {safeFormat(d, 'd')}
                {isToday && !isSelected && (
                  <span className="absolute bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-mauve-400" />
                )}
              </button>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-4 text-[10.5px] text-graphite-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-graphite-900" />
            Selected
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-mauve-400" />
            Today
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-graphite-200" />
            Unavailable
          </span>
        </div>
      </div>

      {/* time slots */}
      <div className="rounded-2xl bg-white border border-ivory-200 p-5 shadow-soft flex flex-col min-h-[420px]">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="eyebrow"><Clock className="h-2.5 w-2.5" /> Available Times</p>
            <p className="mt-1.5 font-serif text-[18px] text-graphite-900 leading-tight tracking-editorial">
              {selectedDate ? safeFormat(selectedDate, 'EEEE, MMMM d') : 'Select a date'}
            </p>
          </div>
        </div>

        {notice ? (
          <BookingNotice {...notice} />
        ) : !selectedDate ? (
          <div className="flex-1 grid place-items-center text-center px-6 py-10 text-graphite-400">
            <div>
              <div className="mx-auto h-11 w-11 rounded-full bg-blush-50 grid place-items-center mb-3 text-mauve-400">
                <Clock className="h-4 w-4" />
              </div>
              <p className="text-[13px]">Choose a date to see available appointment times.</p>
            </div>
          </div>
        ) : loadingSlots ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="h-10 rounded-lg shimmer-bg animate-shimmer" />
            ))}
          </div>
        ) : slots.length === 0 ? (
          <div className="flex-1 grid place-items-center text-center px-6 py-10 text-graphite-500">
            <div>
              <p className="font-serif text-[18px] text-graphite-900 tracking-editorial">Fully booked.</p>
              <p className="mt-1 text-[13px] text-graphite-400">No availability on this day. Please try another date.</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 overflow-y-auto pr-1 -mr-1">
            {slots.map((slot) => {
              const isSelected = selectedSlot ? selectedSlot.label === slot.label : false;
              return (
                <button
                  key={slot.label}
                  type="button"
                  onClick={() => onSlotChange(slot)}
                  className={`px-3 py-2.5 rounded-lg text-[13px] font-medium transition-all duration-200 border ${
                    isSelected
                      ? 'bg-graphite-900 border-graphite-900 text-ivory-50 shadow-soft -translate-y-0.5'
                      : 'bg-ivory-50 border-ivory-200 text-graphite-700 hover:border-graphite-300 hover:bg-white'
                  }`}
                >
                  {slot.label}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
