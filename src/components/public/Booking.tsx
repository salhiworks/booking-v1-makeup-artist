import { ArrowLeft, ArrowRight, CalendarCheck, Loader2, Sparkles } from 'lucide-react';
import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../../lib/supabase';
import { DEMO_BLOCKED_DATES, DEMO_BUSINESS_HOURS } from '../../utils/demoData';
import { useStudio } from '../../contexts/StudioContext';
import type { BlockedDate, BookedSlot, BusinessHour, Service, TimeSlot } from '../../types/database';
import { buildAvailableSlots } from '../../utils/availability';
import { businessNow, resolveTimeZone } from '../../utils/businessTime';
import { formatCurrency, formatDuration, safeFormat, toIsoDate, toTimeString } from '../../utils/format';
import StepIndicator from './booking/StepIndicator';
import ServiceStep from './booking/ServiceStep';
import DateTimeStep, { BookingNotice, type Notice } from './booking/DateTimeStep';
import DetailsStep, { type BookingDetails } from './booking/DetailsStep';
import SuccessScreen from './booking/SuccessScreen';
import { IMAGES } from '../../utils/images';

export interface BookingSectionHandle {
  scrollIntoView: (preselect?: Service) => void;
}

const STEP_LABELS = ['Service', 'Date & Time', 'Your details', 'Requested'];

const LOAD_ERROR = "We couldn't load the available times. Please try again.";

// Setup messages for the site owner: a fresh database vs an older one.
const FRESH_DATABASE: Notice = {
  title: "Online booking isn't set up yet.",
  detail: 'Site owner: run the Full Setup SQL from the guide in the Supabase SQL Editor.',
};
const OUTDATED_DATABASE: Notice = {
  title: 'Online booking needs a database update.',
  detail:
    'Site owner: this database was set up with an earlier version of the guide. Don\'t run the Full Setup SQL again — it can\'t update existing tables. See "Database setup is out of date" in the project README.',
};

const Booking = forwardRef<BookingSectionHandle>(function Booking(_props, ref) {
  const {
    activeServices,
    settings,
    loading: studioLoading,
    loadFailed: studioFailed,
    missingTables,
    refresh: refreshStudio,
  } = useStudio();
  // The business time zone; null = settings row without a valid time_zone.
  const zone = resolveTimeZone(settings);
  const sectionRef = useRef<HTMLElement | null>(null);

  const [currentStep, setCurrentStep] = useState(0);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);
  const [details, setDetails] = useState<BookingDetails>({ full_name: '', email: '', phone: '', notes: '' });
  const [errors, setErrors] = useState<Partial<Record<keyof BookingDetails, string>>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [businessHours, setBusinessHours] = useState<BusinessHour[]>([]);
  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>([]);
  const [appointments, setAppointments] = useState<BookedSlot[]>([]);
  const [loadingAvail, setLoadingAvail] = useState(false);
  const [busyVersion, setBusyVersion] = useState(0);
  // get_booked_slots: "missing" = older SQL without the function.
  const [busyState, setBusyState] = useState<'ok' | 'missing' | 'failed'>('ok');
  const [configFailed, setConfigFailed] = useState(false);
  const [configVersion, setConfigVersion] = useState(0);

  useImperativeHandle(ref, () => ({
    scrollIntoView: (preselect?: Service) => {
      if (preselect) {
        setSelectedService(preselect);
        setCurrentStep(1);
      }
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
  }));

  // Load business hours & blocked dates once
  useEffect(() => {
    let active = true;
    // Demo mode: use safe local data so the calendar still renders.
    if (!isSupabaseConfigured) {
      setBusinessHours(DEMO_BUSINESS_HOURS);
      setBlockedDates(DEMO_BLOCKED_DATES);
      return;
    }
    const load = async () => {
      const [hoursRes, blockedRes] = await Promise.all([
        supabase.from('business_hours').select('*').order('weekday', { ascending: true }),
        supabase.from('blocked_dates').select('*'),
      ]);
      if (!active) return;
      setConfigFailed(Boolean(hoursRes.error || blockedRes.error));
      if (hoursRes.data) setBusinessHours(hoursRes.data as BusinessHour[]);
      if (blockedRes.data) setBlockedDates(blockedRes.data as BlockedDate[]);
    };
    load().catch(() => {
      if (active) setConfigFailed(true);
    });
    return () => {
      active = false;
    };
  }, [configVersion]);

  // Load busy times for the selected date (only when needed). Visitors cannot read
  // appointments; get_booked_slots returns busy times without personal data.
  useEffect(() => {
    if (!selectedDate || !selectedService) return;
    // Demo mode: no real appointments to check.
    if (!isSupabaseConfigured) {
      setAppointments([]);
      setLoadingAvail(false);
      return;
    }
    let active = true;
    setLoadingAvail(true);
    const dateString = toIsoDate(selectedDate);
    supabase
      .rpc('get_booked_slots', { p_from: dateString, p_to: dateString })
      .then(({ data, error }) => {
        if (!active) return;
        // An error never means "all times free": the slots show a message instead.
        setBusyState(
          !error ? 'ok' : error.code === 'PGRST202' || error.code === '42883' ? 'missing' : 'failed'
        );
        setAppointments(
          ((data as BookedSlot[] | null) || []).map((row) => ({
            appointment_date: row.appointment_date,
            start_time: row.start_time,
            end_time: row.end_time,
          }))
        );
        setLoadingAvail(false);
      }, () => {
        if (!active) return;
        setBusyState('failed');
        setLoadingAvail(false);
      });
    return () => {
      active = false;
    };
  }, [selectedDate, selectedService, busyVersion]);

  const retryLoad = () => {
    if (studioFailed) void refreshStudio();
    setConfigVersion((v) => v + 1);
    setBusyVersion((v) => v + 1);
  };

  // Shown instead of the time slots: never "all times free" on an error.
  const bookingNotice: Notice | null =
    missingTables
      ? FRESH_DATABASE
      : studioFailed || configFailed || busyState === 'failed'
      ? { title: LOAD_ERROR, onRetry: retryLoad }
      : busyState === 'missing' || (!zone && settings?.time_zone === undefined)
      ? OUTDATED_DATABASE
      : !zone
      ? {
          title: "Online booking isn't set up yet.",
          detail: 'Site owner: choose your business time zone in the dashboard Settings.',
        }
      : null;

  const slots = useMemo<TimeSlot[]>(() => {
    if (!selectedDate || !selectedService || !zone) return [];
    return buildAvailableSlots({
      date: selectedDate,
      service: selectedService,
      businessHours,
      blockedDates,
      appointments,
      settings,
      now: businessNow(zone),
    });
  }, [selectedDate, selectedService, businessHours, blockedDates, appointments, settings, zone]);

  const validateDetails = useCallback((): boolean => {
    const next: Partial<Record<keyof BookingDetails, string>> = {};
    if (!details.full_name.trim()) next.full_name = 'Please share your name.';
    if (!details.email.trim()) next.email = 'Please share an email.';
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(details.email)) next.email = 'Please enter a valid email.';
    if (!details.phone.trim()) next.phone = 'Please share a phone number.';
    setErrors(next);
    return Object.keys(next).length === 0;
  }, [details]);

  const goNext = useCallback(() => {
    setSubmitError(null);
    if (currentStep === 0 && !selectedService) return;
    if (currentStep === 1 && (!selectedDate || !selectedSlot)) return;
    if (currentStep === 2 && !validateDetails()) return;
    setCurrentStep((s) => Math.min(s + 1, 3));
  }, [currentStep, selectedService, selectedDate, selectedSlot, validateDetails]);

  const goBack = useCallback(() => {
    setSubmitError(null);
    setCurrentStep((s) => Math.max(s - 1, 0));
  }, []);

  const submit = useCallback(async () => {
    if (!selectedService || !selectedDate || !selectedSlot) return;
    if (!validateDetails()) return;
    setSubmitting(true);
    setSubmitError(null);
    // Demo mode: no backend to insert into — show the success state from local data.
    if (!isSupabaseConfigured) {
      setCurrentStep(3);
      setSubmitting(false);
      return;
    }
    try {
      const { error } = await supabase.from('appointments').insert({
        full_name: details.full_name.trim(),
        email: details.email.trim(),
        phone: details.phone.trim(),
        service_id: selectedService.id,
        appointment_date: toIsoDate(selectedDate),
        start_time: toTimeString(selectedSlot.start),
        end_time: toTimeString(selectedSlot.end),
        status: 'pending',
        notes: details.notes.trim() || null,
      });
      if (error) {
        if (error.code === '23P01') {
          // Someone booked this time first: refresh busy times, back to time selection, keep the details.
          setSubmitError(error.message || 'That time was just booked. Please choose another time.');
          setSelectedSlot(null);
          setBusyVersion((v) => v + 1);
          setCurrentStep(1);
        } else {
          setSubmitError(error.message || 'Something went wrong. Please try again.');
        }
        setSubmitting(false);
        return;
      }
      setCurrentStep(3);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error(err);
      setSubmitError('Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }, [selectedService, selectedDate, selectedSlot, details, validateDetails]);

  const reset = () => {
    setSelectedService(null);
    setSelectedDate(null);
    setSelectedSlot(null);
    setDetails({ full_name: '', email: '', phone: '', notes: '' });
    setErrors({});
    setCurrentStep(0);
    setSubmitError(null);
  };

  const canGoNext =
    (currentStep === 0 && !!selectedService) ||
    (currentStep === 1 && !!selectedDate && !!selectedSlot && !bookingNotice) ||
    currentStep === 2;

  return (
    <section ref={sectionRef} id="booking" className="relative py-20 lg:py-28 overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-ivory-50 via-blush-50/30 to-ivory-100" />
      <div className="absolute top-0 right-0 -z-10 h-[360px] w-[420px] rounded-full bg-blush-100/35 blur-3xl" />
      <div className="absolute bottom-0 left-0 -z-10 h-[300px] w-[420px] rounded-full bg-champagne-100/40 blur-3xl" />

      <div className="container-prose">
        <div className="grid lg:grid-cols-[0.85fr,2fr] gap-8 lg:gap-10 items-start">
          {/* sidebar */}
          <aside className="lg:sticky lg:top-24">
            <span className="eyebrow"><CalendarCheck className="h-3 w-3" /> Reserve</span>
            <h2 className="mt-3 font-serif text-[32px] lg:text-[42px] text-graphite-900 leading-[1.05] tracking-editorial text-balance">
              Schedule your
              <span className="italic font-light text-mauve-400"> makeup session</span>.
            </h2>
            <p className="mt-4 text-graphite-500 text-[14.5px] leading-relaxed">
              Choose a service, pick a time that suits you, and we'll prepare the studio for an
              elevated, unhurried appointment built around your look.
            </p>

            <div className="mt-7 relative overflow-hidden rounded-2xl shadow-soft border border-ivory-200 ring-1 ring-graphite-900/5">
              <img
                src={IMAGES.bookingAccent}
                alt="Curated makeup palette with refined tools"
                className="h-44 w-full object-cover transition-transform duration-[1400ms] hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-graphite-900/60 via-graphite-900/15 to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 text-ivory-50">
                <p className="font-serif text-[18px] leading-tight tracking-editorial">Reserve your beauty appointment</p>
                <p className="text-[10px] uppercase tracking-[0.32em] opacity-85 mt-1">By appointment only</p>
              </div>
            </div>

            {selectedService && (
              <div className="mt-5 card-luxe p-5 animate-fade-up">
                <p className="text-[10px] uppercase tracking-[0.28em] text-mauve-400 font-medium">Selected service</p>
                <div className="mt-2 flex items-start justify-between gap-3">
                  <div>
                    <p className="font-serif text-[17px] text-graphite-900 leading-tight tracking-editorial">{selectedService.name}</p>
                    <p className="text-[11.5px] text-graphite-500 mt-1">{formatDuration(selectedService.duration_minutes)}</p>
                  </div>
                  <span className="font-serif text-[17px] text-graphite-900 tracking-editorial">{formatCurrency(selectedService.price)}</span>
                </div>
                {selectedDate && selectedSlot && (
                  <div className="mt-3 pt-3 border-t border-ivory-200 text-[13px] text-graphite-600">
                    <p>{safeFormat(selectedDate, 'EEEE, MMMM d')}</p>
                    <p className="text-graphite-900 font-medium mt-0.5">{selectedSlot.label}</p>
                  </div>
                )}
              </div>
            )}
          </aside>

          {/* card */}
          <div className="card-luxe-hairline p-5 sm:p-7 lg:p-8">
            {currentStep < 3 && (
              <div className="mb-7">
                <StepIndicator steps={STEP_LABELS.slice(0, 3)} currentStep={currentStep} />
              </div>
            )}

            {currentStep === 0 && (
              <div className="animate-fade-up">
                <h3 className="font-serif text-[22px] text-graphite-900 tracking-editorial">Choose your makeup service</h3>
                <p className="mt-1 text-[13px] text-graphite-500">Select the look you'd like to create today.</p>
                <div className="mt-5">
                  {missingTables ? (
                    <BookingNotice {...FRESH_DATABASE} />
                  ) : studioFailed ? (
                    <BookingNotice title={LOAD_ERROR} onRetry={retryLoad} />
                  ) : (
                    <ServiceStep
                      services={activeServices}
                      selectedId={selectedService?.id ?? null}
                      onSelect={(s) => setSelectedService(s)}
                      loading={studioLoading}
                    />
                  )}
                </div>
              </div>
            )}

            {currentStep === 1 && (
              <div className="animate-fade-up">
                <h3 className="font-serif text-[22px] text-graphite-900 tracking-editorial">Pick a date and time</h3>
                <p className="mt-1 text-[13px] text-graphite-500">
                  Available slots are based on the duration of your selected service.
                </p>
                <div className="mt-5">
                  <DateTimeStep
                    selectedDate={selectedDate}
                    selectedSlot={selectedSlot}
                    slots={slots}
                    onDateChange={(d) => {
                      setSelectedDate(d);
                      setSelectedSlot(null);
                    }}
                    onSlotChange={setSelectedSlot}
                    loadingSlots={loadingAvail}
                    businessHours={businessHours}
                    blockedDates={blockedDates}
                    timeZone={zone}
                    notice={bookingNotice}
                  />
                </div>
                {submitError && (
                  <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-[13px] px-3.5 py-2.5">
                    {submitError}
                  </div>
                )}
              </div>
            )}

            {currentStep === 2 && (
              <div className="animate-fade-up">
                <h3 className="font-serif text-[22px] text-graphite-900 tracking-editorial">Your details</h3>
                <p className="mt-1 text-[13px] text-graphite-500">
                  We'll use this only to confirm your appointment and share preparation notes.
                </p>
                <div className="mt-5">
                  <DetailsStep details={details} onChange={setDetails} errors={errors} />
                </div>
                {submitError && (
                  <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 text-rose-700 text-[13px] px-3.5 py-2.5">
                    {submitError}
                  </div>
                )}
              </div>
            )}

            {currentStep === 3 && selectedService && selectedDate && selectedSlot && (
              <div className="animate-fade-up">
                <SuccessScreen
                  service={selectedService}
                  date={selectedDate}
                  slot={selectedSlot}
                  details={details}
                  onAnother={reset}
                />
              </div>
            )}

            {currentStep < 3 && (
              <div className="mt-7 pt-5 border-t border-ivory-200 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                <button
                  type="button"
                  onClick={goBack}
                  disabled={currentStep === 0}
                  className="inline-flex items-center gap-1.5 text-[13px] text-graphite-500 hover:text-graphite-900 disabled:opacity-0 disabled:pointer-events-none transition"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back
                </button>

                {currentStep === 2 ? (
                  <button
                    type="button"
                    onClick={submit}
                    disabled={submitting}
                    className="btn-primary"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        Sending request...
                      </>
                    ) : (
                      <>
                        Request Appointment
                        <Sparkles className="h-3.5 w-3.5" />
                      </>
                    )}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={goNext}
                    disabled={!canGoNext}
                    className="btn-primary"
                  >
                    Continue
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
});

export default Booking;
