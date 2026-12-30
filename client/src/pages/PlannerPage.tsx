import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Compass,
  Loader2,
  MapPin,
  MessageSquareText,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import {
  ACCOMMODATION_TYPES,
  DIETARY_PREFERENCES,
  INTERESTS,
  SUPPORTED_CURRENCIES,
  TRANSPORTATION_MODES,
  TRAVEL_STYLES,
  tripPlanInputSchema,
  type AccommodationType,
  type DietaryPreference,
  type Interest,
  type TransportationMode,
  type TravelStyle,
  type TripPlanInput,
} from '@wayyoudream/shared';
import { Badge, Button, Card, Container } from '@/components/common';
import { OptionPillGroup } from '@/components/planner/OptionPillGroup';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { createTripDraft } from '@/services/trips';
import { formatCurrency } from '@/utils/currency';
import { formatSlugLabel, getTripDurationDays } from '@/utils/labels';
import { cn } from '@/utils/cn';

const DRAFT_STORAGE_KEY = 'wyd-planner-draft-v1';

const STEPS = [
  { id: 1, title: 'Where & When', subtitle: 'Destination and travel dates' },
  { id: 2, title: 'Group & Budget', subtitle: 'Travellers and currency' },
  { id: 3, title: 'Style & Interests', subtitle: 'What inspires this trip' },
  { id: 4, title: 'Stay, Food & Transit', subtitle: 'Personalize comfort & pace' },
  { id: 5, title: 'Review & Create', subtitle: 'Confirm your trip brief' },
] as const;

function getDefaultDates() {
  const start = new Date();
  start.setDate(start.getDate() + 21);
  const end = new Date(start);
  end.setDate(end.getDate() + 5);
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
  };
}

function loadStoredDraft(): Partial<TripPlanInput> | null {
  try {
    const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Partial<TripPlanInput>) : null;
  } catch {
    return null;
  }
}

export function PlannerPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const { isAuthenticated, preferences } = useAuth();

  const defaults = useMemo(() => getDefaultDates(), []);
  const stored = useMemo(() => loadStoredDraft(), []);

  const [step, setStep] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [stepError, setStepError] = useState<string | null>(null);
  const [activityTagInput, setActivityTagInput] = useState('');

  const [form, setForm] = useState<TripPlanInput>(() => {
    const qpDest = searchParams.get('destination');
    const qpStart = searchParams.get('startDate');
    const qpEnd = searchParams.get('endDate');
    const qpAdults = searchParams.get('adults');
    const qpBudget = searchParams.get('budget');
    const qpCurrency = searchParams.get('currency');

    return {
      title: stored?.title ?? '',
      startingLocation: stored?.startingLocation ?? '',
      destination: qpDest ?? stored?.destination ?? '',
      startDate: qpStart ?? stored?.startDate ?? defaults.start,
      endDate: qpEnd ?? stored?.endDate ?? defaults.end,
      travellers: {
        adults: qpAdults ? Math.max(1, Number(qpAdults) || 2) : stored?.travellers?.adults ?? 2,
        children: stored?.travellers?.children ?? 0,
      },
      totalBudget: qpBudget ? Math.max(100, Number(qpBudget) || 2500) : stored?.totalBudget ?? 2500,
      currency: (qpCurrency ?? stored?.currency ?? 'USD').toUpperCase(),
      preferences: {
        travelStyles: stored?.preferences?.travelStyles?.length
          ? stored.preferences.travelStyles
          : (['cultural', 'food-exploration'] as TravelStyle[]),
        interests: stored?.preferences?.interests ?? (['historical-places', 'local-food'] as Interest[]),
        accommodationTypes:
          stored?.preferences?.accommodationTypes ?? (['hotel'] as AccommodationType[]),
        dietaryPreferences:
          stored?.preferences?.dietaryPreferences ?? (['no-preference'] as DietaryPreference[]),
        transportationModes:
          stored?.preferences?.transportationModes ?? (['mixed'] as TransportationMode[]),
        activityPreferences: stored?.preferences?.activityPreferences ?? [],
        additionalRequirements: stored?.preferences?.additionalRequirements ?? '',
      },
    };
  });

  // Apply authenticated user defaults only when no URL query override exists
  useEffect(() => {
    if (!preferences) return;
    setForm((prev) => {
      const hasUrlCurrency = searchParams.has('currency');
      return {
        ...prev,
        currency: hasUrlCurrency ? prev.currency : preferences.preferredCurrency || prev.currency,
        preferences: {
          ...prev.preferences,
          travelStyles:
            prev.preferences.travelStyles.length > 0
              ? prev.preferences.travelStyles
              : ((preferences.travelPreferences.travelStyles as TravelStyle[]) || ['cultural']),
        },
      };
    });
  }, [preferences, searchParams]);

  // Persist wizard progress in sessionStorage so refreshes never lose user input
  useEffect(() => {
    try {
      window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(form));
    } catch {
      // Ignore storage quota errors
    }
  }, [form]);

  const durationDays = getTripDurationDays(form.startDate, form.endDate);
  const totalTravellers = form.travellers.adults + form.travellers.children;
  const perPersonEstimate = totalTravellers > 0 ? form.totalBudget / totalTravellers : 0;
  const dailyEstimate = durationDays > 0 ? form.totalBudget / durationDays : 0;

  const toggleInArray = <T extends string>(
    list: readonly T[],
    value: T,
    max?: number,
  ): T[] => {
    if (list.includes(value)) return list.filter((item) => item !== value);
    if (max && list.length >= max) return [...list];
    return [...list, value];
  };

  const validateCurrentStep = (): boolean => {
    setStepError(null);
    if (step === 1) {
      if (form.destination.trim().length < 2) {
        setStepError('Please enter your destination city, region, or country.');
        return false;
      }
      if (!form.startDate || !form.endDate || form.endDate < form.startDate) {
        setStepError('Return date must be on or after your departure date.');
        return false;
      }
      if (durationDays < 1 || durationDays > 30) {
        setStepError('Trips must be between 1 and 30 days.');
        return false;
      }
    }
    if (step === 2) {
      if (form.travellers.adults < 1) {
        setStepError('At least 1 adult traveller is required.');
        return false;
      }
      if (!Number.isFinite(form.totalBudget) || form.totalBudget <= 0) {
        setStepError('Please enter a valid total budget greater than 0.');
        return false;
      }
    }
    if (step === 3 && form.preferences.travelStyles.length === 0) {
      setStepError('Select at least one travel style so we can pace your trip.');
      return false;
    }
    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    setStep((prev) => Math.min(STEPS.length, prev + 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setStepError(null);
    setStep((prev) => Math.max(1, prev - 1));
  };

  const addActivityTag = () => {
    const cleaned = activityTagInput.trim();
    if (!cleaned) return;
    const current = form.preferences.activityPreferences ?? [];
    if (current.length >= 15 || current.includes(cleaned)) {
      setActivityTagInput('');
      return;
    }
    setForm((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        activityPreferences: [...current, cleaned],
      },
    }));
    setActivityTagInput('');
  };

  const handleSubmit = async () => {
    setStepError(null);
    const parsed = tripPlanInputSchema.safeParse({
      ...form,
      title: form.title?.trim() || undefined,
      startingLocation: form.startingLocation?.trim() || undefined,
    });

    if (!parsed.success) {
      setStepError(parsed.error.issues[0]?.message || 'Please check your trip details.');
      return;
    }

    setSubmitting(true);
    try {
      const { trip, message } = await createTripDraft(parsed.data);
      window.sessionStorage.removeItem(DRAFT_STORAGE_KEY);
      toast.success(message || 'Trip draft created!');
      navigate(`/trip/${trip.id}`);
    } catch (err) {
      setStepError(
        err instanceof Error
          ? err.message
          : 'Unable to save your trip draft. Check your connection and try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Container className="max-w-4xl pb-20 pt-24 sm:pb-24 sm:pt-32">
      {/* Header & Planning Mode Switcher */}
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Badge tone="accent" className="mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            {isAuthenticated ? 'Signed-in Trip Planner' : 'Guest Trip Planner · No Login Needed'}
          </Badge>
          <h1 className="text-3xl font-semibold text-ink sm:text-4xl">Plan Your Next Journey</h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Tell us where you dream of going. We&apos;ll save a structured trip brief ready for AI
            itinerary generation.
          </p>
        </div>

        <div className="inline-flex w-fit rounded-full border border-border bg-surface p-1 shadow-subtle">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-1.5 text-xs font-semibold text-brand-contrast">
            <Compass className="h-3.5 w-3.5" />
            Quick Planner
          </span>
          <Link
            to="/plan/chat"
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:text-ink"
          >
            <MessageSquareText className="h-3.5 w-3.5" />
            AI Chat
          </Link>
        </div>
      </div>

      {/* Stepper */}
      <nav aria-label="Trip planning progress" className="mb-8">
        <ol className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {STEPS.map((s) => {
            const isActive = s.id === step;
            const isCompleted = s.id < step;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (s.id < step) {
                      setStepError(null);
                      setStep(s.id);
                    }
                  }}
                  disabled={s.id > step}
                  className={cn(
                    'flex w-full flex-col items-center gap-1.5 rounded-2xl border p-2 text-center transition-all sm:items-start sm:p-3 sm:text-left',
                    isActive
                      ? 'border-brand bg-surface shadow-subtle'
                      : isCompleted
                        ? 'cursor-pointer border-accent/50 bg-accent-soft/40'
                        : 'border-border/70 bg-surface/40 opacity-70',
                  )}
                >
                  <div className="flex w-full items-center justify-between">
                    <span
                      className={cn(
                        'inline-flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold',
                        isActive
                          ? 'bg-brand text-brand-contrast'
                          : isCompleted
                            ? 'bg-accent text-forest-dark'
                            : 'bg-border text-ink-muted',
                      )}
                    >
                      {isCompleted ? <CheckCircle2 className="h-3.5 w-3.5" /> : s.id}
                    </span>
                  </div>
                  <span className="hidden text-xs font-semibold text-ink sm:block">{s.title}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Wizard Card */}
      <Card elevated className="overflow-hidden p-4 sm:p-8">
        <div className="mb-6 border-b border-border pb-4">
          <h2 className="text-2xl font-semibold text-ink">
            {STEPS[step - 1]?.title}
          </h2>
          <p className="mt-1 text-sm text-ink-secondary">{STEPS[step - 1]?.subtitle}</p>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -14 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className="space-y-6"
          >
            {step === 1 && (
              <>
                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      <MapPin className="h-3.5 w-3.5 text-accent-ink dark:text-gold" />
                      Destination *
                    </span>
                    <input
                      type="text"
                      value={form.destination}
                      onChange={(e) => setForm({ ...form, destination: e.target.value })}
                      placeholder="Kyoto, Japan · Lisbon · Patagonia"
                      className="h-12 w-full rounded-xl border border-border bg-canvas px-4 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Starting location (optional)
                    </span>
                    <input
                      type="text"
                      value={form.startingLocation ?? ''}
                      onChange={(e) => setForm({ ...form, startingLocation: e.target.value })}
                      placeholder="London, UK · New York · Singapore"
                      className="h-12 w-full rounded-xl border border-border bg-canvas px-4 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid gap-5 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      <Calendar className="h-3.5 w-3.5 text-accent-ink dark:text-gold" />
                      Departure date *
                    </span>
                    <input
                      type="date"
                      value={form.startDate}
                      onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                      className="h-12 w-full rounded-xl border border-border bg-canvas px-4 text-sm text-ink focus:border-accent focus:outline-none"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      <Calendar className="h-3.5 w-3.5 text-accent-ink dark:text-gold" />
                      Return date *
                    </span>
                    <input
                      type="date"
                      value={form.endDate}
                      min={form.startDate}
                      onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                      className="h-12 w-full rounded-xl border border-border bg-canvas px-4 text-sm text-ink focus:border-accent focus:outline-none"
                    />
                  </label>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-canvas/70 px-4 py-3 text-sm">
                  <span className="text-ink-secondary">Computed trip duration</span>
                  <Badge tone={durationDays > 0 && durationDays <= 30 ? 'brand' : 'danger'}>
                    {durationDays > 0 ? `${durationDays} day${durationDays === 1 ? '' : 's'}` : 'Invalid date range'}
                  </Badge>
                </div>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Custom trip title (optional)
                  </span>
                  <input
                    type="text"
                    value={form.title ?? ''}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder={
                      form.destination
                        ? `${durationDays || 5}-Day ${form.destination} Escape`
                        : 'Spring in Kyoto'
                    }
                    className="h-12 w-full rounded-xl border border-border bg-canvas px-4 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                  />
                </label>
              </>
            )}

            {step === 2 && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="flex items-center justify-between rounded-2xl border border-border bg-canvas p-4">
                    <div>
                      <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                        <Users className="h-4 w-4 text-accent-ink dark:text-gold" />
                        Adults
                      </p>
                      <p className="text-xs text-ink-muted">Ages 13 and above</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        aria-label="Decrease adults"
                        onClick={() =>
                          setForm({
                            ...form,
                            travellers: {
                              ...form.travellers,
                              adults: Math.max(1, form.travellers.adults - 1),
                            },
                          })
                        }
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-ink hover:bg-surface-elevated"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-6 text-center text-base font-semibold text-ink">
                        {form.travellers.adults}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase adults"
                        onClick={() =>
                          setForm({
                            ...form,
                            travellers: {
                              ...form.travellers,
                              adults: Math.min(30, form.travellers.adults + 1),
                            },
                          })
                        }
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-ink hover:bg-surface-elevated"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between rounded-2xl border border-border bg-canvas p-4">
                    <div>
                      <p className="text-sm font-semibold text-ink">Children</p>
                      <p className="text-xs text-ink-muted">Ages 0 to 12</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        aria-label="Decrease children"
                        onClick={() =>
                          setForm({
                            ...form,
                            travellers: {
                              ...form.travellers,
                              children: Math.max(0, form.travellers.children - 1),
                            },
                          })
                        }
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-ink hover:bg-surface-elevated"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="w-6 text-center text-base font-semibold text-ink">
                        {form.travellers.children}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase children"
                        onClick={() =>
                          setForm({
                            ...form,
                            travellers: {
                              ...form.travellers,
                              children: Math.min(20, form.travellers.children + 1),
                            },
                          })
                        }
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-ink hover:bg-surface-elevated"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="grid gap-5 sm:grid-cols-3">
                  <label className="block sm:col-span-1">
                    <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Currency (ISO)
                    </span>
                    <select
                      value={form.currency}
                      onChange={(e) => setForm({ ...form, currency: e.target.value })}
                      className="h-12 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
                    >
                      {SUPPORTED_CURRENCIES.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code} — {c.name}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="block sm:col-span-2">
                    <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      <Wallet className="h-3.5 w-3.5 text-accent-ink dark:text-gold" />
                      Total trip budget ({form.currency}) *
                    </span>
                    <input
                      type="number"
                      min={50}
                      step={50}
                      value={form.totalBudget}
                      onChange={(e) =>
                        setForm({ ...form, totalBudget: Math.max(0, Number(e.target.value)) })
                      }
                      className="h-12 w-full rounded-xl border border-border bg-canvas px-4 text-sm text-ink focus:border-accent focus:outline-none"
                    />
                  </label>
                </div>

                {/* Live code-calculated budget preview */}
                <div className="grid gap-3 rounded-2xl border border-border bg-canvas/70 p-4 sm:grid-cols-3">
                  <div>
                    <span className="text-[11px] text-ink-muted">Total budget</span>
                    <p className="mt-0.5 font-serif text-xl font-semibold text-ink">
                      {formatCurrency(form.totalBudget || 0, form.currency)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] text-ink-muted">Per traveller ({totalTravellers})</span>
                    <p className="mt-0.5 font-serif text-xl font-semibold text-ink">
                      {formatCurrency(Math.round(perPersonEstimate), form.currency)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] text-ink-muted">Daily average ({durationDays} days)</span>
                    <p className="mt-0.5 font-serif text-xl font-semibold text-ink">
                      {formatCurrency(Math.round(dailyEstimate), form.currency)}
                    </p>
                  </div>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <OptionPillGroup
                  label="Travel styles *"
                  helperText="Select 1 to 5"
                  options={TRAVEL_STYLES}
                  selected={form.preferences.travelStyles}
                  maxSelected={5}
                  onToggle={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      preferences: {
                        ...prev.preferences,
                        travelStyles: toggleInArray(prev.preferences.travelStyles, value, 5),
                      },
                    }))
                  }
                />

                <div className="h-px bg-border" />

                <OptionPillGroup
                  label="Interests"
                  helperText="Pick everything you enjoy"
                  options={INTERESTS}
                  selected={form.preferences.interests}
                  onToggle={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      preferences: {
                        ...prev.preferences,
                        interests: toggleInArray(prev.preferences.interests, value),
                      },
                    }))
                  }
                />
              </>
            )}

            {step === 4 && (
              <>
                <OptionPillGroup
                  label="Accommodation preferences"
                  options={ACCOMMODATION_TYPES}
                  selected={form.preferences.accommodationTypes}
                  onToggle={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      preferences: {
                        ...prev.preferences,
                        accommodationTypes: toggleInArray(prev.preferences.accommodationTypes, value),
                      },
                    }))
                  }
                />

                <OptionPillGroup
                  label="Food & dietary preferences"
                  options={DIETARY_PREFERENCES}
                  selected={form.preferences.dietaryPreferences}
                  onToggle={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      preferences: {
                        ...prev.preferences,
                        dietaryPreferences: toggleInArray(prev.preferences.dietaryPreferences, value),
                      },
                    }))
                  }
                />

                <OptionPillGroup
                  label="Transportation preferences"
                  options={TRANSPORTATION_MODES}
                  selected={form.preferences.transportationModes}
                  onToggle={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      preferences: {
                        ...prev.preferences,
                        transportationModes: toggleInArray(prev.preferences.transportationModes, value),
                      },
                    }))
                  }
                />

                <div>
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Specific activity ideas (optional)
                  </span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={activityTagInput}
                      onChange={(e) => setActivityTagInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          addActivityTag();
                        }
                      }}
                      placeholder="e.g. Kayaking, cooking class, sunrise hike"
                      className="h-11 flex-1 rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                    />
                    <Button variant="secondary" size="md" onClick={addActivityTag}>
                      Add
                    </Button>
                  </div>
                  {(form.preferences.activityPreferences?.length ?? 0) > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {form.preferences.activityPreferences?.map((tag) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              preferences: {
                                ...prev.preferences,
                                activityPreferences: prev.preferences.activityPreferences?.filter(
                                  (t) => t !== tag,
                                ),
                              },
                            }))
                          }
                          className="cursor-pointer rounded-full bg-brand-soft px-3 py-1 text-xs font-medium text-forest hover:bg-danger-soft hover:text-danger dark:text-gold"
                        >
                          {tag} ×
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <label className="block">
                  <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Additional requirements (optional)
                  </span>
                  <textarea
                    rows={3}
                    value={form.preferences.additionalRequirements ?? ''}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        preferences: {
                          ...prev.preferences,
                          additionalRequirements: e.target.value,
                        },
                      }))
                    }
                    placeholder="Accessibility needs, slow mornings, celebrating an anniversary, must-see landmarks..."
                    className="w-full rounded-xl border border-border bg-canvas p-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
                  />
                </label>
              </>
            )}

            {step === 5 && (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-border bg-canvas/70 p-4">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                      Route &amp; Dates
                    </span>
                    <p className="mt-1.5 font-serif text-xl font-semibold text-ink">
                      {form.destination}
                    </p>
                    {form.startingLocation && (
                      <p className="text-xs text-ink-secondary">From {form.startingLocation}</p>
                    )}
                    <p className="mt-2 text-sm text-ink-secondary">
                      {form.startDate} → {form.endDate} ({durationDays} days)
                    </p>
                  </div>

                  <div className="rounded-2xl border border-border bg-canvas/70 p-4">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                      Group &amp; Budget
                    </span>
                    <p className="mt-1.5 font-serif text-xl font-semibold text-ink">
                      {formatCurrency(form.totalBudget, form.currency)}
                    </p>
                    <p className="mt-1 text-sm text-ink-secondary">
                      {form.travellers.adults} adult{form.travellers.adults === 1 ? '' : 's'}
                      {form.travellers.children > 0
                        ? `, ${form.travellers.children} child${form.travellers.children === 1 ? '' : 'ren'}`
                        : ''}
                    </p>
                    <p className="text-xs text-ink-muted">
                      ~{formatCurrency(Math.round(dailyEstimate), form.currency)}/day · ~
                      {formatCurrency(Math.round(perPersonEstimate), form.currency)}/person
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-border bg-canvas/70 p-4 space-y-2.5 text-sm">
                  <div>
                    <span className="font-semibold text-ink">Styles: </span>
                    <span className="text-ink-secondary">
                      {form.preferences.travelStyles.map(formatSlugLabel).join(', ')}
                    </span>
                  </div>
                  {form.preferences.interests.length > 0 && (
                    <div>
                      <span className="font-semibold text-ink">Interests: </span>
                      <span className="text-ink-secondary">
                        {form.preferences.interests.map(formatSlugLabel).join(', ')}
                      </span>
                    </div>
                  )}
                  <div>
                    <span className="font-semibold text-ink">Stays: </span>
                    <span className="text-ink-secondary">
                      {form.preferences.accommodationTypes.length
                        ? form.preferences.accommodationTypes.map(formatSlugLabel).join(', ')
                        : 'Flexible'}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-ink">Dining: </span>
                    <span className="text-ink-secondary">
                      {form.preferences.dietaryPreferences.map(formatSlugLabel).join(', ')}
                    </span>
                  </div>
                  <div>
                    <span className="font-semibold text-ink">Transit: </span>
                    <span className="text-ink-secondary">
                      {form.preferences.transportationModes.map(formatSlugLabel).join(', ')}
                    </span>
                  </div>
                  {form.preferences.additionalRequirements && (
                    <div>
                      <span className="font-semibold text-ink">Notes: </span>
                      <span className="text-ink-secondary">
                        {form.preferences.additionalRequirements}
                      </span>
                    </div>
                  )}
                </div>

                {!isAuthenticated && (
                  <div className="flex items-start gap-3 rounded-2xl border border-accent/40 bg-accent-soft/45 p-4 text-xs leading-relaxed text-ink-secondary">
                    <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-ink dark:text-gold" />
                    <p>
                      <strong className="text-ink">Guest session active:</strong> Your trip draft
                      will be stored securely using a server-managed HTTP-only cookie and kept for
                      24 hours. Sign in or create an account anytime to transfer it permanently.
                    </p>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {stepError && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger"
          >
            {stepError}
          </div>
        )}

        {/* Footer navigation */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6">
          <Button
            variant="ghost"
            onClick={handleBack}
            disabled={step === 1 || submitting}
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>

          {step < STEPS.length ? (
            <Button variant="primary" onClick={handleNext}>
              Continue
              <ArrowRight className="h-4 w-4" />
            </Button>
          ) : (
            <Button
              variant="accent"
              size="lg"
              onClick={() => void handleSubmit()}
              disabled={submitting}
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              Save Trip Draft
            </Button>
          )}
        </div>
      </Card>
    </Container>
  );
}
