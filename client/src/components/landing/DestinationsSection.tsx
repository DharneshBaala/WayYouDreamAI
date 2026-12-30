import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, Compass, MapPin } from 'lucide-react';
import { Badge, Container } from '@/components/common';
import { POPULAR_DESTINATIONS } from '@/data/landingData';
import { formatCurrency } from '@/utils/currency';
import { cn } from '@/utils/cn';

const REGIONS = ['All', 'Europe', 'Asia-Pacific', 'Africa & Middle East'] as const;

export function DestinationsSection() {
  const [activeRegion, setActiveRegion] = useState<(typeof REGIONS)[number]>('All');

  const visible =
    activeRegion === 'All'
      ? POPULAR_DESTINATIONS
      : POPULAR_DESTINATIONS.filter((d) => d.region === activeRegion);

  return (
    <section id="destinations" className="scroll-mt-20 py-20 sm:py-24">
      <Container>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-ink dark:text-gold">
              Worldwide Inspiration
            </span>
            <h2 className="mt-3 text-3xl font-semibold text-ink sm:text-4xl lg:text-[2.75rem]">
              Popular Destinations Around the Globe
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
              Curated starting points spanning continents—each with estimated daily costs clearly
              labelled as rough guidance until live provider pricing is connected.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter destinations by region"
            className="flex flex-wrap gap-2"
          >
            {REGIONS.map((region) => (
              <button
                key={region}
                type="button"
                role="tab"
                aria-selected={activeRegion === region}
                onClick={() => setActiveRegion(region)}
                className={cn(
                  'cursor-pointer rounded-full border px-4 py-2 text-xs font-medium transition-all',
                  activeRegion === region
                    ? 'border-brand bg-brand text-brand-contrast shadow-subtle'
                    : 'border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink',
                )}
              >
                {region}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((dest, index) => (
            <motion.article
              key={dest.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some' }}
              transition={{ duration: 0.45, delay: index * 0.05, ease: 'easeOut' }}
              className="group flex flex-col overflow-hidden rounded-[1.5rem] border border-border bg-surface shadow-subtle transition-all duration-300 hover:-translate-y-1 hover:shadow-card"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-forest-dark/15">
                <img
                  src={dest.image}
                  alt={`${dest.name}, ${dest.country}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-forest-dark/70 via-transparent to-transparent" />
                <div className="absolute inset-x-4 bottom-4 flex items-end justify-between gap-3">
                  <div>
                    <p className="flex items-center gap-1 text-xs font-medium text-gold">
                      <MapPin className="h-3.5 w-3.5" />
                      {dest.country}
                    </p>
                    <h3 className="mt-0.5 font-serif text-2xl font-semibold text-white">
                      {dest.name}
                    </h3>
                  </div>
                  <Badge className="border-white/20 bg-forest-dark/75 text-white backdrop-blur-sm">
                    {dest.idealDuration}
                  </Badge>
                </div>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <p className="text-xs font-semibold text-accent-ink dark:text-gold">
                  {dest.recommendedStyle}
                </p>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-secondary">
                  {dest.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {dest.attractions.map((spot) => (
                    <span
                      key={spot}
                      className="rounded-full bg-canvas px-2.5 py-1 text-[11px] font-medium text-ink-secondary"
                    >
                      {spot}
                    </span>
                  ))}
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                  <div>
                    <span className="block text-[11px] text-ink-muted">Est. daily budget</span>
                    <span className="text-sm font-semibold text-ink">
                      ~{formatCurrency(dest.estimatedDailyUsd, 'USD')}{' '}
                      <span className="text-xs font-normal text-ink-muted">/ person</span>
                    </span>
                  </div>
                  <Link
                    to={`/plan?destination=${encodeURIComponent(`${dest.name}, ${dest.country}`)}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-forest transition-colors hover:text-accent-ink dark:text-gold dark:hover:text-ivory"
                  >
                    Plan trip
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <Link
            to="/explore"
            className="inline-flex items-center gap-2 rounded-full border border-border-strong bg-surface px-5 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-elevated"
          >
            <Compass className="h-4 w-4 text-accent-ink dark:text-gold" />
            Explore all global destinations
          </Link>
        </div>
      </Container>
    </section>
  );
}
