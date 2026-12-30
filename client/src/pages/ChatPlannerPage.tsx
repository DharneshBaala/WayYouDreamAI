import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Compass, MessageSquareText, Plus, Sparkles } from 'lucide-react';
import { Badge, Button, Card, Container } from '@/components/common';
import { TravelChatPanel } from '@/components/planner/TravelChatPanel';
import { useAuth } from '@/hooks/useAuth';
import { fetchMyTripsOverview } from '@/services/auth';
import { fetchGuestTrips } from '@/services/trips';
import { cn } from '@/utils/cn';

export function ChatPlannerPage() {
  const { isAuthenticated } = useAuth();
  const [selectedTripId, setSelectedTripId] = useState<string | undefined>(undefined);

  const authTripsQuery = useQuery({
    queryKey: ['my-trips-chat-list'],
    queryFn: () => fetchMyTripsOverview(),
    enabled: isAuthenticated,
  });

  const guestTripsQuery = useQuery({
    queryKey: ['guest-trips-chat-list'],
    queryFn: () => fetchGuestTrips(),
    enabled: !isAuthenticated,
  });

  const trips = isAuthenticated
    ? authTripsQuery.data?.trips ?? []
    : guestTripsQuery.data?.trips ?? [];

  const selectedTrip = trips.find((t) => t.id === selectedTripId);

  return (
    <Container className="pb-20 pt-28 sm:pt-32">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <Badge tone="accent" className="mb-3">
            <Sparkles className="h-3.5 w-3.5" />
            Conversational AI Planning Mode
          </Badge>
          <h1 className="text-3xl font-semibold text-ink sm:text-4xl">
            AI Travel Assistant
          </h1>
          <p className="mt-1.5 text-sm text-ink-secondary">
            Shape a new journey from conversation or select an existing trip to propose live edits.
          </p>
        </div>

        <div className="inline-flex rounded-full border border-border bg-surface p-1 shadow-subtle">
          <Link
            to="/plan"
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium text-ink-secondary transition-colors hover:text-ink"
          >
            <Compass className="h-3.5 w-3.5" />
            Quick Planner
          </Link>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand px-3.5 py-1.5 text-xs font-semibold text-brand-contrast">
            <MessageSquareText className="h-3.5 w-3.5" />
            AI Chat
          </span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-12 lg:gap-6">
        {/* Compact horizontal trip switcher on mobile/tablet */}
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1 lg:hidden">
          <button
            type="button"
            onClick={() => setSelectedTripId(undefined)}
            className={cn(
              'shrink-0 cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors',
              !selectedTripId
                ? 'border-brand bg-brand text-brand-contrast'
                : 'border-border bg-surface text-ink-secondary',
            )}
          >
            General Discovery
          </button>
          {trips.map((trip) => (
            <button
              key={trip.id}
              type="button"
              onClick={() => setSelectedTripId(trip.id)}
              className={cn(
                'max-w-[14rem] shrink-0 cursor-pointer truncate rounded-full border px-4 py-2 text-xs font-semibold transition-colors',
                selectedTripId === trip.id
                  ? 'border-brand bg-brand text-brand-contrast'
                  : 'border-border bg-surface text-ink-secondary',
              )}
            >
              {trip.title}
            </button>
          ))}
        </div>

        {/* Rich trip context sidebar on desktop */}
        <aside className="hidden lg:col-span-4 lg:block xl:col-span-3">
          <Card className="space-y-3 p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-sans text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Trip Context
              </h2>
              <Link to="/plan">
                <Button variant="ghost" size="sm" className="h-7 px-2 text-xs">
                  <Plus className="h-3.5 w-3.5" />
                  New
                </Button>
              </Link>
            </div>

            <button
              type="button"
              onClick={() => setSelectedTripId(undefined)}
              className={cn(
                'w-full cursor-pointer rounded-xl border px-3 py-2.5 text-left text-sm transition-colors',
                !selectedTripId
                  ? 'border-brand bg-brand text-brand-contrast'
                  : 'border-border bg-canvas text-ink-secondary hover:border-border-strong hover:text-ink',
              )}
            >
              <p className="font-semibold">General Discovery</p>
              <p className="text-[11px] opacity-80">Brainstorm a brand-new trip</p>
            </button>

            {trips.length > 0 && (
              <div className="space-y-2 border-t border-border pt-3">
                <p className="text-[11px] font-medium text-ink-muted">
                  {isAuthenticated ? 'Your saved trips' : 'Your guest drafts'}
                </p>
                {trips.map((trip) => (
                  <button
                    key={trip.id}
                    type="button"
                    onClick={() => setSelectedTripId(trip.id)}
                    className={cn(
                      'w-full cursor-pointer rounded-xl border px-3 py-2.5 text-left text-sm transition-colors',
                      selectedTripId === trip.id
                        ? 'border-brand bg-brand text-brand-contrast'
                        : 'border-border bg-canvas text-ink-secondary hover:border-border-strong hover:text-ink',
                    )}
                  >
                    <p className="truncate font-semibold">{trip.title}</p>
                    <p className="truncate text-[11px] opacity-80">{trip.destination}</p>
                  </button>
                ))}
              </div>
            )}

            {selectedTrip && (
              <Link to={`/trip/${selectedTrip.id}`} className="block pt-1">
                <Button variant="secondary" size="sm" className="w-full">
                  Open full itinerary
                </Button>
              </Link>
            )}
          </Card>
        </aside>

        {/* Live Chat */}
        <div className="lg:col-span-8 xl:col-span-9">
          <TravelChatPanel
            tripId={selectedTripId}
            tripTitle={selectedTrip?.title}
            className="h-[calc(100svh-16.5rem)] min-h-[26rem] lg:h-[calc(100svh-17rem)]"
          />
        </div>
      </div>
    </Container>
  );
}
