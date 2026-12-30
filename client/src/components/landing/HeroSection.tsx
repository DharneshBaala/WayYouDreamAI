import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  MapPin,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { SUPPORTED_CURRENCIES } from '@wayyoudream/shared';
import { Button, Container } from '@/components/common';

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

export function HeroSection() {
  const navigate = useNavigate();
  const defaults = getDefaultDates();

  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState(defaults.start);
  const [endDate, setEndDate] = useState(defaults.end);
  const [travellers, setTravellers] = useState('2');
  const [budget, setBudget] = useState('2500');
  const [currency, setCurrency] = useState('USD');
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!destination.trim()) {
      setFormError('Enter a destination city or country to start planning.');
      return;
    }
    if (endDate < startDate) {
      setFormError('Return date must be on or after your departure date.');
      return;
    }
    setFormError(null);
    const params = new URLSearchParams({
      destination: destination.trim(),
      startDate,
      endDate,
      adults: travellers,
      budget,
      currency,
    });
    navigate(`/plan?${params.toString()}`);
  };

  return (
    <section className="relative flex min-h-[88svh] items-end overflow-hidden bg-forest-dark pb-10 pt-24 text-white sm:min-h-[92vh] sm:pb-16 sm:pt-32">
      {/* Full-bleed hero photograph with graceful forest fallback */}
      <img
        src="/images/hero-travel.jpg"
        alt="Serene Mediterranean coastline bathed in golden hour sunlight"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Editorial deep-forest overlay gradients for crisp contrast */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-forest-dark via-forest-dark/55 to-forest-dark/35"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-forest-dark/80 via-forest-dark/30 to-transparent"
      />

      <Container className="relative z-10 w-full">
        <div className="max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: 'easeOut' }}
            className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-forest-dark/60 px-4 py-1.5 text-xs font-medium tracking-wide text-gold backdrop-blur-sm"
          >
            <Sparkles className="h-3.5 w-3.5" />
            AI-Powered Global Travel Planning · Dream it. Plan it. Live it.
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: 'easeOut' }}
            className="mt-5 font-serif text-[2.15rem] font-semibold leading-[1.08] tracking-tight text-white sm:mt-6 sm:text-6xl lg:text-[4.25rem]"
          >
            Your Next Adventure Starts Here.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16, ease: 'easeOut' }}
            className="mt-5 max-w-2xl text-base leading-relaxed text-ivory/90 sm:text-lg"
          >
            Design deeply personalized itineraries for anywhere in the world—complete with realistic
            day-by-day schedules, verified stays and dining, and transparent budgets. Start
            instantly as a guest.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.24, ease: 'easeOut' }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <Button variant="accent" size="lg" onClick={() => navigate('/plan')}>
              Plan My Trip
              <ArrowRight className="h-4 w-4" />
            </Button>
            <a href="#samples">
              <Button
                variant="secondary"
                size="lg"
                className="border-white/30 bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
              >
                Explore Sample Itineraries
              </Button>
            </a>
          </motion.div>
        </div>

        {/* Quick Trip-Planning Form */}
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.32, ease: 'easeOut' }}
          aria-label="Quick trip planning form"
          className="mt-10 rounded-[1.5rem] border border-white/15 bg-surface/95 p-4 text-ink shadow-elevated backdrop-blur-xl sm:mt-12 sm:p-5"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-12 lg:items-end lg:gap-3.5">
            <label className="block min-w-0 sm:col-span-2 lg:col-span-3">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                <MapPin className="h-3.5 w-3.5 text-accent-ink dark:text-gold" />
                Destination
              </span>
              <input
                type="text"
                value={destination}
                onChange={(e) => {
                  setDestination(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Kyoto, Amalfi Coast, Cape Town..."
                className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none sm:text-sm"
              />
            </label>

            <label className="block min-w-0 lg:col-span-2">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                <Calendar className="h-3.5 w-3.5 text-accent-ink dark:text-gold" />
                Depart
              </span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="h-11 w-full min-w-0 rounded-xl border border-border bg-canvas px-3 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
              />
            </label>

            <label className="block min-w-0 lg:col-span-2">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                <Calendar className="h-3.5 w-3.5 text-accent-ink dark:text-gold" />
                Return
              </span>
              <input
                type="date"
                value={endDate}
                min={startDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="h-11 w-full min-w-0 rounded-xl border border-border bg-canvas px-3 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
              />
            </label>

            <label className="block min-w-0 lg:col-span-1">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                <Users className="h-3.5 w-3.5 text-accent-ink dark:text-gold" />
                Guests
              </span>
              <select
                value={travellers}
                onChange={(e) => setTravellers(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-canvas px-2.5 text-base text-ink focus:border-accent focus:outline-none sm:text-sm"
              >
                {[1, 2, 3, 4, 5, 6, 8].map((count) => (
                  <option key={count} value={count}>
                    {count}
                  </option>
                ))}
              </select>
            </label>

            <div className="min-w-0 lg:col-span-2">
              <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                <Wallet className="h-3.5 w-3.5 text-accent-ink dark:text-gold" />
                Budget
              </span>
              <div className="flex overflow-hidden rounded-xl border border-border bg-canvas focus-within:border-accent">
                <select
                  aria-label="Currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="h-11 border-r border-border bg-transparent px-2 text-xs font-semibold text-ink focus:outline-none"
                >
                  {SUPPORTED_CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={100}
                  step={100}
                  aria-label="Total trip budget"
                  value={budget}
                  onChange={(e) => setBudget(e.target.value)}
                  className="h-11 w-full min-w-0 bg-transparent px-2.5 text-base text-ink focus:outline-none sm:text-sm"
                />
              </div>
            </div>

            <div className="sm:col-span-2 lg:col-span-2">
              <Button type="submit" variant="primary" className="h-11 w-full">
                Generate Plan
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {formError && (
            <p role="alert" className="mt-2.5 text-xs font-medium text-danger">
              {formError}
            </p>
          )}
          <p className="mt-2.5 text-[11px] text-ink-muted">
            No account required to start planning. All budgets support international ISO currencies.
          </p>
        </motion.form>
      </Container>
    </section>
  );
}
