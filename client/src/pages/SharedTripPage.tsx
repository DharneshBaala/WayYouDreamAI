import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowRight,
  Calendar,
  Clock,
  Info,
  MapPin,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { Badge, Button, Card, Container, ErrorState, Skeleton } from '@/components/common';
import { fetchSharedTrip } from '@/services/share';
import { formatCurrency } from '@/utils/currency';
import { formatSlugLabel } from '@/utils/labels';

export function SharedTripPage() {
  const { token = '' } = useParams();

  const query = useQuery({
    queryKey: ['shared-trip', token],
    queryFn: () => fetchSharedTrip(token),
    enabled: Boolean(token),
    retry: 0,
  });

  if (query.isLoading) {
    return (
      <Container className="max-w-4xl pb-20 pt-28 sm:pt-32">
        <Skeleton className="h-12 w-72" />
        <Skeleton className="mt-6 h-60 w-full rounded-2xl" />
      </Container>
    );
  }

  if (query.isError || !query.data) {
    return (
      <Container className="max-w-3xl pb-20 pt-28 sm:pt-32">
        <ErrorState
          title="Shared itinerary unavailable"
          description={
            query.error instanceof Error
              ? query.error.message
              : 'This link may have expired, been revoked, or set to private.'
          }
          action={
            <Link to="/plan">
              <Button variant="primary">Plan your own trip</Button>
            </Link>
          }
        />
      </Container>
    );
  }

  const { trip } = query.data;
  const totalTravellers = trip.travellers.adults + trip.travellers.children;

  return (
    <Container className="max-w-4xl pb-24 pt-28 sm:pt-32">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Badge tone="accent">Read-Only Shared Itinerary</Badge>
        <Link to={`/plan?destination=${encodeURIComponent(trip.destination)}`}>
          <Button variant="secondary" size="sm">
            Plan your own trip
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>

      {/* Hero Header */}
      <Card elevated className="overflow-hidden p-0">
        <div className="bg-forest p-7 text-ivory sm:p-9 dark:bg-[#132925]">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gold">
            <MapPin className="h-3.5 w-3.5" />
            {trip.destination}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-white sm:text-5xl">
            {trip.title}
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ivory/85 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-gold" />
              {trip.startDate} → {trip.endDate} ({trip.durationDays} days)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-gold" />
              {totalTravellers} traveller{totalTravellers === 1 ? '' : 's'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Wallet className="h-4 w-4 text-gold" />
              Budget: {formatCurrency(trip.totalBudget, trip.currency)}
            </span>
          </div>
        </div>

        {trip.overview && (
          <div className="p-6 sm:p-8">
            <h2 className="text-xl font-semibold text-ink">Overview</h2>
            <p className="mt-2 text-sm leading-relaxed text-ink-secondary sm:text-base">
              {trip.overview}
            </p>
          </div>
        )}
      </Card>

      {/* Budget Summary */}
      {trip.budgetBreakdown && (
        <Card className="mt-6 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-semibold text-ink">Estimated Budget Breakdown</h2>
            <Badge tone="neutral">Estimates Only</Badge>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {trip.budgetBreakdown.categories
              .filter((c) => c.amount > 0)
              .map((cat) => (
                <div key={cat.category} className="rounded-xl bg-canvas p-3">
                  <span className="text-[11px] text-ink-muted">{formatSlugLabel(cat.category)}</span>
                  <p className="mt-0.5 text-sm font-semibold text-ink">
                    {formatCurrency(cat.amount, trip.budgetBreakdown!.currency)}
                  </p>
                </div>
              ))}
          </div>
        </Card>
      )}

      {/* Daily Schedule */}
      <div className="mt-8 space-y-6">
        {trip.itinerary.map((day) => (
          <Card key={day.dayNumber} elevated className="p-6">
            <div className="border-b border-border pb-4">
              <Badge tone="brand" className="mb-2">
                Day {day.dayNumber}
                {day.date ? ` · ${day.date}` : ''}
              </Badge>
              <h2 className="font-serif text-2xl font-semibold text-ink">{day.title}</h2>
              <p className="mt-1 text-sm text-ink-secondary">{day.summary}</p>
            </div>

            <div className="mt-4 space-y-4">
              {day.activities.map((act) => (
                <div key={act.id} className="rounded-2xl border border-border bg-canvas/60 p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-brand-soft px-2.5 py-0.5 text-[11px] font-semibold capitalize text-forest dark:text-gold">
                      {act.slot}
                    </span>
                    {act.suggestedStartTime && (
                      <span className="text-xs font-medium text-ink-muted">{act.suggestedStartTime}</span>
                    )}
                    <Badge
                      tone={act.source === 'provider_verified' ? 'success' : 'warning'}
                      className="text-[10px]"
                    >
                      {act.source === 'provider_verified' ? 'Verified' : <><Sparkles className="h-3 w-3" /> Suggestion</>}
                    </Badge>
                  </div>
                  <h3 className="mt-2 font-serif text-lg font-semibold text-ink">{act.title}</h3>
                  <p className="mt-1 text-sm text-ink-secondary">{act.description}</p>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-ink-muted">
                    {act.place?.name && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3 w-3" /> {act.place.name}
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" /> {act.durationMinutes} min
                    </span>
                    {act.estimatedCost && (
                      <span>
                        Est. {formatCurrency(act.estimatedCost.amount, act.estimatedCost.currency)}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>

      {/* Footer note */}
      <p className="mt-8 flex items-center justify-center gap-1.5 text-center text-xs text-ink-muted">
        <Info className="h-3.5 w-3.5" />
        Shared securely via WayYouDream AI · Private account details are never exposed.
      </p>
    </Container>
  );
}
