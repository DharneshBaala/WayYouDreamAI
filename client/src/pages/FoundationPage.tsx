import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { CheckCircle2, Database, MapPin, RefreshCw, Sparkles, Type } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  Container,
  ErrorState,
  Skeleton,
} from '@/components/common';
import { fetchHealthStatus } from '@/services/api';

const BRAND_SWATCHES = [
  { name: 'Deep Forest Green', hex: '#183B36', role: 'Primary brand', swatchClass: 'bg-forest' },
  { name: 'Champagne Gold', hex: '#D5B88A', role: 'Refined accent', swatchClass: 'bg-gold' },
  { name: 'Warm Ivory', hex: '#F7F5EF', role: 'Light canvas', swatchClass: 'bg-ivory border border-border' },
  { name: 'Charcoal', hex: '#26312F', role: 'Primary ink', swatchClass: 'bg-charcoal' },
  { name: 'White', hex: '#FFFFFF', role: 'Light surface', swatchClass: 'bg-white border border-border' },
  { name: 'Muted Grey', hex: '#858B87', role: 'Secondary metadata', swatchClass: 'bg-muted-grey' },
] as const;

const ARCHITECTURE_PILLARS = [
  {
    icon: Sparkles,
    title: 'Provider-Agnostic AI Layer',
    description: 'Server-side AI service interface with shared Zod JSON validation so models can evolve without rewriting routes.',
  },
  {
    icon: MapPin,
    title: 'Verified Places Pipeline',
    description: 'Strict separation between AI-suggested ideas and provider-verified coordinates, ratings, and opening hours.',
  },
  {
    icon: Database,
    title: 'Scalable MongoDB Schemas',
    description: 'Indexed Mongoose models for Users, Trips, GuestSessions (TTL), Conversations, TripShares (hashed), and SavedPlaces.',
  },
] as const;

export function FoundationPage() {
  const healthQuery = useQuery({
    queryKey: ['api-health'],
    queryFn: fetchHealthStatus,
    retry: 1,
  });

  return (
    <Container className="py-12 sm:py-16">
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="max-w-3xl"
      >
        <Badge tone="accent" className="mb-5">
          Phase 1 Complete · Workspace Foundation
        </Badge>
        <h1 className="text-4xl font-semibold leading-tight text-ink sm:text-5xl">
          WayYouDream AI Design System &amp; Architecture
        </h1>
        <p className="mt-4 text-base leading-relaxed text-ink-secondary sm:text-lg">
          Dream it. Plan it. Live it. The monorepo foundation, strict TypeScript configuration,
          shared Zod validation contracts, Mongoose models, Express API skeleton, and light/dark
          design tokens are in place.
        </p>
      </motion.section>

      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {/* Live API Health Verification */}
        <Card elevated className="lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-semibold text-ink">Backend API Connectivity</h2>
              <p className="mt-1 text-sm text-ink-secondary">
                Live check against <code className="rounded bg-canvas px-1.5 py-0.5 text-xs">GET /api/health</code>
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void healthQuery.refetch()}
              disabled={healthQuery.isFetching}
            >
              <RefreshCw className={`h-4 w-4 ${healthQuery.isFetching ? 'animate-spin' : ''}`} />
              Recheck
            </Button>
          </div>

          <div className="mt-6">
            {healthQuery.isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-16 w-full" />
              </div>
            ) : healthQuery.isError ? (
              <ErrorState
                title="API server unreachable"
                description="Start the backend with npm run dev to verify live health telemetry from the Express server."
                action={
                  <Button variant="primary" size="sm" onClick={() => void healthQuery.refetch()}>
                    Retry connection
                  </Button>
                }
              />
            ) : healthQuery.data ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-border bg-canvas/70 p-4">
                  <span className="text-xs font-medium text-ink-muted">API Status</span>
                  <div className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-success">
                    <CheckCircle2 className="h-4 w-4" />
                    {healthQuery.data.status.toUpperCase()}
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-canvas/70 p-4">
                  <span className="text-xs font-medium text-ink-muted">Database</span>
                  <div className="mt-1.5 text-sm font-semibold text-ink">
                    {healthQuery.data.database.replace('_', ' ')}
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-canvas/70 p-4">
                  <span className="text-xs font-medium text-ink-muted">AI Provider</span>
                  <div className="mt-1.5 text-sm font-semibold text-ink">
                    {healthQuery.data.providers.ai.provider} ({healthQuery.data.providers.ai.configured ? 'key set' : 'needs key'})
                  </div>
                </div>
                <div className="rounded-xl border border-border bg-canvas/70 p-4">
                  <span className="text-xs font-medium text-ink-muted">Maps API</span>
                  <div className="mt-1.5 text-sm font-semibold text-ink">
                    {healthQuery.data.providers.maps.configured ? 'Configured' : 'Needs key'}
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </Card>

        {/* Typography Preview */}
        <Card>
          <div className="flex items-center gap-2 text-ink-muted">
            <Type className="h-4 w-4 text-accent-ink dark:text-gold" />
            <span className="text-xs font-medium uppercase tracking-wider">Typography</span>
          </div>
          <p className="mt-4 font-serif text-3xl font-semibold leading-tight text-ink">
            Playfair Display
          </p>
          <p className="mt-1 text-xs text-ink-muted">Editorial serif for headings &amp; hero titles</p>
          <div className="my-5 h-px bg-border" />
          <p className="font-sans text-lg font-medium text-ink">Plus Jakarta Sans</p>
          <p className="mt-1 text-sm leading-relaxed text-ink-secondary">
            Clean, modern sans-serif for itineraries, forms, budgets, and global currency figures.
          </p>
        </Card>
      </div>

      {/* Brand Palette */}
      <section className="mt-10">
        <h2 className="text-2xl font-semibold text-ink">Brand Colour System</h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Toggle light and dark themes in the header to inspect dedicated surface tokens.
        </p>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {BRAND_SWATCHES.map((swatch) => (
            <div
              key={swatch.hex}
              className="overflow-hidden rounded-2xl border border-border bg-surface shadow-subtle"
            >
              <div className={`h-20 w-full ${swatch.swatchClass}`} />
              <div className="p-3">
                <p className="text-xs font-semibold text-ink">{swatch.name}</p>
                <p className="mt-0.5 font-mono text-[11px] text-ink-muted">{swatch.hex}</p>
                <p className="mt-1 text-[11px] text-ink-secondary">{swatch.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Architecture Pillars */}
      <section className="mt-10 grid gap-5 md:grid-cols-3">
        {ARCHITECTURE_PILLARS.map((pillar) => {
          const Icon = pillar.icon;
          return (
            <Card key={pillar.title}>
              <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-forest dark:text-gold">
                <Icon className="h-5 w-5" strokeWidth={1.75} />
              </div>
              <h3 className="text-lg font-semibold text-ink">{pillar.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                {pillar.description}
              </p>
            </Card>
          );
        })}
      </section>
    </Container>
  );
}
