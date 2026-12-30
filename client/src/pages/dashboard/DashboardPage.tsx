import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Bookmark,
  Calendar,
  CheckCircle2,
  Compass,
  Heart,
  Luggage,
  MessageSquareText,
  Plus,
} from 'lucide-react';
import { Badge, Button, Card, EmptyState, ErrorState, Skeleton } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { fetchMyTripsOverview } from '@/services/auth';
import { fetchSavedPlaces, removeSavedPlace } from '@/services/places';
import { formatCurrency } from '@/utils/currency';

export function DashboardPage() {
  const { user, preferences } = useAuth();
  const queryClient = useQueryClient();
  const toast = useToast();

  const tripsQuery = useQuery({
    queryKey: ['my-trips-overview'],
    queryFn: () => fetchMyTripsOverview(),
  });

  const savedQuery = useQuery({
    queryKey: ['saved-places'],
    queryFn: fetchSavedPlaces,
  });

  const stats = tripsQuery.data?.stats;
  const recentTrips = tripsQuery.data?.trips.slice(0, 4) ?? [];
  const savedPlaces = savedQuery.data ?? [];

  const handleRemoveFavourite = async (placeId: string, name: string) => {
    try {
      await removeSavedPlace(placeId);
      toast.info(`Removed ${name} from favourites.`);
      void queryClient.invalidateQueries({ queryKey: ['saved-places'] });
      void queryClient.invalidateQueries({ queryKey: ['my-trips-overview'] });
    } catch {
      toast.error('Could not remove favourite.');
    }
  };

  const statCards = [
    { label: 'Total Trips', value: stats?.totalTrips ?? 0, icon: Luggage },
    { label: 'Upcoming / Planned', value: stats?.upcomingTrips ?? 0, icon: Calendar },
    { label: 'Completed', value: stats?.completedTrips ?? 0, icon: CheckCircle2 },
    { label: 'Saved Places', value: stats?.savedPlaces ?? 0, icon: Bookmark },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="relative overflow-hidden rounded-[1.75rem] bg-forest p-5 text-ivory shadow-card sm:p-9 dark:bg-[#132925]"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gold/15 blur-3xl"
        />
        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-gold">
              Traveller Dashboard
            </span>
            <h1 className="mt-2 font-serif text-3xl font-semibold text-white sm:text-4xl">
              Welcome back, {user?.name.split(' ')[0] || 'Traveller'}.
            </h1>
            <p className="mt-2 max-w-xl text-sm text-ivory/80">
              Default currency: <strong className="text-white">{preferences?.preferredCurrency || 'USD'}</strong>.
              Start a new itinerary, revisit saved plans, or refine an adventure with the AI assistant.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/plan">
              <Button variant="accent" size="md">
                <Plus className="h-4 w-4" />
                Plan New Trip
              </Button>
            </Link>
            <Link to="/plan/chat">
              <Button
                variant="secondary"
                size="md"
                className="border-white/25 bg-white/10 text-white hover:bg-white/20"
              >
                <MessageSquareText className="h-4 w-4" />
                AI Chat
              </Button>
            </Link>
          </div>
        </div>
      </motion.section>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.label} className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-ink-muted">{card.label}</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-forest dark:text-gold">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              {tripsQuery.isLoading ? (
                <Skeleton className="mt-3 h-8 w-12" />
              ) : (
                <p className="mt-3 font-serif text-3xl font-semibold text-ink">{card.value}</p>
              )}
            </Card>
          );
        })}
      </section>

      {/* Recent Trips */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-ink">Your Recent Trips</h2>
          <Link
            to="/my-trips"
            className="text-sm font-medium text-forest hover:underline dark:text-gold"
          >
            View all trips
          </Link>
        </div>

        {tripsQuery.isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <Skeleton className="h-36 rounded-2xl" />
            <Skeleton className="h-36 rounded-2xl" />
          </div>
        ) : tripsQuery.isError ? (
          <ErrorState
            title="Could not load trips"
            description={tripsQuery.error instanceof Error ? tripsQuery.error.message : 'Please try again.'}
            action={
              <Button variant="secondary" size="sm" onClick={() => void tripsQuery.refetch()}>
                Retry
              </Button>
            }
          />
        ) : recentTrips.length === 0 ? (
          <EmptyState
            title="No saved trips yet"
            description="Plan your first adventure anywhere in the world—your saved itineraries and budgets will appear here."
            action={
              <div className="flex flex-wrap justify-center gap-3">
                <Link to="/plan">
                  <Button variant="primary">
                    <Plus className="h-4 w-4" />
                    Plan my first trip
                  </Button>
                </Link>
                <Link to="/explore">
                  <Button variant="secondary">
                    <Compass className="h-4 w-4" />
                    Explore destinations
                  </Button>
                </Link>
              </div>
            }
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {recentTrips.map((trip) => (
              <Link key={trip.id} to={`/my-trips/${trip.id}`}>
                <Card className="h-full transition-colors hover:border-border-strong">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-semibold text-ink">{trip.title}</h3>
                      <p className="mt-0.5 text-sm text-ink-secondary">{trip.destination}</p>
                    </div>
                    <Badge tone="brand" className="capitalize">{trip.status}</Badge>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
                    <span>
                      {trip.startDate} → {trip.endDate}
                    </span>
                    <span className="font-semibold text-ink">
                      {formatCurrency(trip.totalBudget, trip.currency)}
                    </span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Saved Favourite Destinations */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold text-ink">Saved Favourite Places</h2>
          <Link
            to="/explore"
            className="text-sm font-medium text-forest hover:underline dark:text-gold"
          >
            Explore more
          </Link>
        </div>

        {savedPlaces.length === 0 ? (
          <Card className="p-6 text-center text-sm text-ink-secondary">
            Heart any destination, hotel, restaurant, or attraction on{' '}
            <Link to="/explore" className="font-semibold text-forest hover:underline dark:text-gold">
              Explore
            </Link>{' '}
            to keep a personal wishlist here.
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {savedPlaces.slice(0, 6).map((place) => (
              <Card key={place.placeId} className="flex flex-col justify-between gap-3 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <Badge tone="neutral" className="mb-1.5 text-[10px] capitalize">
                      {place.category}
                    </Badge>
                    <h3 className="font-serif text-lg font-semibold text-ink">{place.name}</h3>
                    {place.location?.country && (
                      <p className="text-xs text-ink-muted">{place.location.country}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove ${place.name}`}
                    onClick={() => void handleRemoveFavourite(place.placeId, place.name)}
                    className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-danger-soft text-danger"
                  >
                    <Heart className="h-3.5 w-3.5 fill-current" />
                  </button>
                </div>
                <Link
                  to={`/plan?destination=${encodeURIComponent(place.name)}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline dark:text-gold"
                >
                  Plan trip here
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
