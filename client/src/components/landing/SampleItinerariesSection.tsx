import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Calendar, Eye, MapPin, Users, X } from 'lucide-react';
import { Badge, Button, Container } from '@/components/common';
import { SAMPLE_ITINERARIES, type SampleItinerary } from '@/data/landingData';
import { formatCurrency } from '@/utils/currency';

export function SampleItinerariesSection() {
  const [selected, setSelected] = useState<SampleItinerary | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  return (
    <section id="samples" className="scroll-mt-20 py-20 sm:py-24">
      <Container>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-ink dark:text-gold">
              Sample Itineraries
            </span>
            <h2 className="mt-3 text-3xl font-semibold text-ink sm:text-4xl lg:text-[2.75rem]">
              See What a Thoughtful Plan Looks Like
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
              Preview clearly labelled editorial sample itineraries before generating your own
              personalized trip.
            </p>
          </div>
          <Badge tone="warning" className="w-fit">
            Sample Content · Illustrative Estimates
          </Badge>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {SAMPLE_ITINERARIES.map((plan, index) => (
            <motion.article
              key={plan.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.45, delay: index * 0.06, ease: 'easeOut' }}
              className="flex flex-col overflow-hidden rounded-[1.5rem] border border-border bg-surface shadow-subtle"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-forest-dark/15">
                <img
                  src={plan.image}
                  alt={plan.title}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
                <div className="absolute left-3.5 top-3.5">
                  <Badge className="border-white/25 bg-forest-dark/80 text-gold backdrop-blur-sm">
                    Sample Itinerary
                  </Badge>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {plan.destination}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {plan.durationLabel}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Users className="h-3.5 w-3.5" />
                    {plan.travellerType}
                  </span>
                </div>

                <h3 className="mt-3 text-2xl font-semibold text-ink">{plan.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-secondary">
                  {plan.summary}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {plan.highlights.map((h) => (
                    <span
                      key={h}
                      className="rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-medium text-forest dark:text-gold"
                    >
                      {h}
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-4">
                  <div>
                    <span className="block text-[11px] text-ink-muted">Illustrative est. total</span>
                    <span className="text-sm font-semibold text-ink">
                      ~{formatCurrency(plan.estimatedBudgetUsd, 'USD')}
                    </span>
                  </div>
                  <Button variant="secondary" size="sm" onClick={() => setSelected(plan)}>
                    <Eye className="h-3.5 w-3.5" />
                    Preview Days
                  </Button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </Container>

      {/* Interactive Day-by-Day Sample Preview Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-forest-dark/70 p-4 backdrop-blur-sm"
            onClick={() => setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="sample-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[90svh] w-full max-w-2xl flex-col overflow-hidden rounded-[1.5rem] border border-border bg-surface shadow-elevated"
            >
              <div className="relative h-44 shrink-0 overflow-hidden">
                <img
                  src={selected.image}
                  alt={selected.title}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-dark/85 via-forest-dark/35 to-transparent" />
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close sample itinerary preview"
                  className="absolute right-4 top-4 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-forest-dark/70 text-white backdrop-blur-sm transition-colors hover:bg-forest-dark"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="absolute bottom-4 left-6 right-6 text-white">
                  <span className="text-xs font-medium text-gold">
                    Sample Itinerary · {selected.durationLabel}
                  </span>
                  <h3 id="sample-modal-title" className="mt-0.5 font-serif text-2xl font-semibold">
                    {selected.title}
                  </h3>
                </div>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-6">
                <p className="rounded-xl border border-warning/30 bg-warning-soft px-3.5 py-2.5 text-xs text-ink-secondary">
                  This is an illustrative sample itinerary. Live places, opening hours, and
                  pricing are verified when generating real trips in Phases 5–9.
                </p>

                {selected.days.map((day) => (
                  <div
                    key={day.day}
                    className="rounded-2xl border border-border bg-canvas/70 p-4"
                  >
                    <div className="flex items-baseline gap-2.5">
                      <span className="rounded-full bg-brand px-2.5 py-0.5 text-[11px] font-semibold text-brand-contrast">
                        Day {day.day}
                      </span>
                      <h4 className="text-lg font-semibold text-ink">{day.title}</h4>
                    </div>
                    <dl className="mt-3 space-y-2 text-sm">
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wider text-accent-ink dark:text-gold">
                          Morning
                        </dt>
                        <dd className="mt-0.5 text-ink-secondary">{day.morning}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wider text-accent-ink dark:text-gold">
                          Afternoon
                        </dt>
                        <dd className="mt-0.5 text-ink-secondary">{day.afternoon}</dd>
                      </div>
                      <div>
                        <dt className="text-xs font-semibold uppercase tracking-wider text-accent-ink dark:text-gold">
                          Evening
                        </dt>
                        <dd className="mt-0.5 text-ink-secondary">{day.evening}</dd>
                      </div>
                    </dl>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-surface px-6 py-4">
                <span className="text-xs text-ink-muted">
                  Illustrative estimate: ~{formatCurrency(selected.estimatedBudgetUsd, 'USD')}
                </span>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>
                    Close
                  </Button>
                  <Link
                    to={`/plan?destination=${encodeURIComponent(selected.destination)}`}
                    onClick={() => setSelected(null)}
                  >
                    <Button variant="primary" size="sm">
                      Customize this trip
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
