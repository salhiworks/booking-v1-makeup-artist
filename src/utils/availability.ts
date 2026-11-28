import { addMinutes, isAfter, isBefore } from 'date-fns';
import type { BlockedDate, BookedSlot, BusinessHour, BusinessSettings, Service, TimeSlot } from '../types/database';
import { parseTimeOnDate, safeFormat, toIsoDate } from './format';
import { businessNow } from './businessTime';

interface BuildSlotsArgs {
  date: Date;
  service: Service;
  businessHours: BusinessHour[];
  blockedDates: BlockedDate[];
  appointments: BookedSlot[];
  settings: BusinessSettings | null;
  now?: Date;
}

const DEFAULT_INTERVAL = 30;
const DEFAULT_NOTICE = 2;

export function buildAvailableSlots({
  date,
  service,
  businessHours,
  blockedDates,
  appointments,
  settings,
  now = businessNow(settings?.time_zone),
}: BuildSlotsArgs): TimeSlot[] {
  if (!date || !service) return [];

  const interval = settings?.slot_interval_minutes ?? DEFAULT_INTERVAL;
  const noticeHours = settings?.booking_notice_hours ?? DEFAULT_NOTICE;
  const noticeCutoff = new Date(now.getTime() + noticeHours * 60 * 60 * 1000);

  const dateString = toIsoDate(date);

  // 1. blocked date?
  const isBlocked = blockedDates.some((b) => b.blocked_date === dateString);
  if (isBlocked) return [];

  // 2. find business hours for weekday
  const weekday = date.getDay();
  const hours = businessHours.find((h) => h.weekday === weekday);
  if (!hours || !hours.is_open) return [];

  const openStart = parseTimeOnDate(date, hours.start_time);
  const openEnd = parseTimeOnDate(date, hours.end_time);
  if (!isAfter(openEnd, openStart)) return [];

  // 3. existing appointments for this day (exclude cancelled)
  const dayAppointments = appointments.filter(
    (a) => a.appointment_date === dateString && a.status !== 'cancelled'
  );

  // 4. generate slots
  const slots: TimeSlot[] = [];
  let cursor = new Date(openStart);
  while (true) {
    const slotEnd = addMinutes(cursor, service.duration_minutes);
    if (isAfter(slotEnd, openEnd)) break;

    // notice rule (on the business clock; the database applies the same rule)
    const meetsNotice = !isBefore(cursor, noticeCutoff);

    if (meetsNotice) {
      // overlap rule: new_start < existing_end AND new_end > existing_start
      const overlaps = dayAppointments.some((a) => {
        const existingStart = parseTimeOnDate(date, a.start_time);
        const existingEnd = parseTimeOnDate(date, a.end_time);
        return cursor < existingEnd && slotEnd > existingStart;
      });

      if (!overlaps) {
        slots.push({
          start: new Date(cursor),
          end: new Date(slotEnd),
          label: safeFormat(cursor, 'h:mm a'),
        });
      }
    }

    cursor = addMinutes(cursor, interval);
    if (slots.length > 200) break; // safety
  }

  return slots;
}

export function weekdayLabel(weekday: number): string {
  return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][weekday] || '';
}

export function shortWeekdayLabel(weekday: number): string {
  return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][weekday] || '';
}
