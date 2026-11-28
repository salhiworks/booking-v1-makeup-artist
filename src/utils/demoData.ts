// Safe, locally-defined fallback data used only when Supabase env vars are missing.
// As soon as VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY are present, the app
// stops using these and reads from Supabase normally.

import type { BlockedDate, BusinessHour, BusinessSettings, Service } from '../types/database';

export const DEMO_SETTINGS: BusinessSettings = {
  id: 'demo-settings',
  business_name: 'Maison Lumière',
  business_email: 'hello@maisonlumiere.studio',
  business_phone: '+1 (555) 555-1212',
  business_address: '123 Champagne Lane, Suite 4, Beverly Hills, CA',
  slot_interval_minutes: 30,
  booking_notice_hours: 2,
  time_zone: 'America/New_York',
  created_at: new Date().toISOString(),
};

export const DEMO_SERVICES: Service[] = [
  {
    id: 'demo-soft-glam',
    name: 'Soft Glam Makeup',
    description:
      'A polished daytime look with luminous skin, lifted eyes, and a perfected lip. Ideal for events, dinners, and special days.',
    duration_minutes: 60,
    price: 165,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-full-glam',
    name: 'Full Glam Makeup',
    description:
      'Camera-ready glamour with high-impact eyes, sculpted contours, and a flawless complexion that lasts all evening.',
    duration_minutes: 90,
    price: 220,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-bridal-trial',
    name: 'Bridal Makeup Trial',
    description:
      'A relaxed pre-wedding session to design and refine your bridal look — every detail tailored to your inspiration.',
    duration_minutes: 90,
    price: 195,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-bridal-day',
    name: 'Bridal Makeup Session',
    description:
      'Wedding-day makeup with on-location prep, touch-up kit, and unhurried, considered service from start to finish.',
    duration_minutes: 120,
    price: 360,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-photoshoot',
    name: 'Photoshoot Makeup',
    description:
      'Editorial-grade beauty made for studio, campaign, and lookbook photography. Skin-first and lens-tested.',
    duration_minutes: 75,
    price: 240,
    is_active: true,
    created_at: new Date().toISOString(),
  },
  {
    id: 'demo-consultation',
    name: 'Makeup Consultation',
    description:
      'A private consultation to discuss your goals, complexion, and the looks that will photograph and wear best for you.',
    duration_minutes: 30,
    price: 75,
    is_active: true,
    created_at: new Date().toISOString(),
  },
];

export const DEMO_BUSINESS_HOURS: BusinessHour[] = [
  { id: 'demo-h-0', weekday: 0, is_open: false, start_time: '00:00:00', end_time: '00:00:00' },
  { id: 'demo-h-1', weekday: 1, is_open: true, start_time: '09:00:00', end_time: '19:00:00' },
  { id: 'demo-h-2', weekday: 2, is_open: true, start_time: '09:00:00', end_time: '19:00:00' },
  { id: 'demo-h-3', weekday: 3, is_open: true, start_time: '09:00:00', end_time: '19:00:00' },
  { id: 'demo-h-4', weekday: 4, is_open: true, start_time: '09:00:00', end_time: '19:00:00' },
  { id: 'demo-h-5', weekday: 5, is_open: true, start_time: '09:00:00', end_time: '19:00:00' },
  { id: 'demo-h-6', weekday: 6, is_open: true, start_time: '08:00:00', end_time: '17:00:00' },
];

export const DEMO_BLOCKED_DATES: BlockedDate[] = [];
