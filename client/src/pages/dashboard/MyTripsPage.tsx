import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Calendar,
  Copy,
  ExternalLink,
  Pencil,
  Plus,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import { TRIP_STATUSES, type TripSummaryDTO } from '@wayyoudream/shared';
import { Badge, Button, Card, EmptyState, ErrorState, Skeleton } from '@/components/common';
import { EditTripModal } from '@/components/dashboard/EditTripModal';
import { useToast } from '@/hooks/useToast';
import { fetchMyTripsOverview } from '@/services/auth';
import { deleteTripById, duplicateTripById } from '@/services/trips';
import { formatCurrency } from '@/utils/currency';
import { cn } from '@/utils/cn';

export function MyTripsPage() {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editingTrip, setEditingTrip] = useState<TripSummaryDTO | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['my-trips', search, statusFilter],
    queryFn: () => fetchMyTripsOverview({ search: search.trim() || undefined, status: statusFilter }),
  });

  const trips = query.data?.trips ?? [];

  const invalidateAll = () => {
    void queryClient.invalidateQueries({ queryKey: ['my-trips'] });
    void queryClient.invalidateQueries({ queryKey: ['my-trips-overview'] });
  };

  const handleDuplicate = async (trip: TripSummaryDTO) => {
    setBusyId(trip.id);
    try {
      await duplicateTripById(trip.id);
      toast.success(`Duplicated "${trip.title}".`);
      invalidateAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to duplicate trip.');
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (trip: TripSummaryDTO) => {
    const confirmed = window.confirm(`Delete "${trip.title}"? This action cannot be undone.`);
    if (!confirmed) return;
    setBusyId(trip.id);
    try {
      await deleteTripById(trip.id);
      toast.info('Trip deleted.');
      invalidateAll();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to delete trip.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-3xl font-semibold text-ink sm:text-4xl">My Trips</h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Manage upcoming plans, completed journeys, drafts, and duplicates in one place.
          </p>
        </div>
        <Link to="/plan">
          <Button variant="primary">
            <Plus className="h-4 w-4" />
            New Trip
          </Button>
        </Link>
      </div>

      {/* Search & Quick Filter Pills */}
      <Card className="space-y-3 p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by trip title or destination..."
            className="h-11 w-full rounded-xl border border-border bg-canvas pl-10 pr-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {['all', ...TRIP_STATUSES].map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={cn(
                'cursor-pointer rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors',
                statusFilter === s
                  ? 'border-brand bg-brand text-brand-contrast'
                  : 'border-border bg-canvas text-ink-secondary hover:border-border-strong hover:text-ink',
              )}
            >
              {s === 'all' ? 'All Trips' : s}
            </button>
          ))}
        </div>
      </Card>

      {query.isLoading ? (
        <div className="grid gap-4 md:grid-cols-2">
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-44 rounded-2xl" />
        </div>
      ) : query.isError ? (
        <ErrorState
          title="Unable to load saved trips"
          description={query.error instanceof Error ? query.error.message : 'Please try again.'}
          action={
            <Button variant="secondary" size="sm" onClick={() => void query.refetch()}>
              Retry
            </Button>
          }
        />
      ) : trips.length === 0 ? (
        <EmptyState
          title={search || statusFilter !== 'all' ? 'No matching trips' : 'Your trip collection is empty'}
          description={
            search || statusFilter !== 'all'
              ? 'Try clearing your search or choosing a different status filter.'
              : 'Generate your first itinerary in the trip planner and save it to manage it here.'
          }
          action={
            <Link to="/plan">
              <Button variant="primary">
                <Plus className="h-4 w-4" />
                Plan a trip
              </Button>
            </Link>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {trips.map((trip) => {
            const isBusy = busyId === trip.id;
            const totalTravellers = trip.travellers.adults + trip.travellers.children;
            return (
              <Card key={trip.id} className="flex flex-col justify-between gap-4 p-5 transition-colors hover:border-border-strong">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        to={`/my-trips/${trip.id}`}
                        className="font-serif text-xl font-semibold text-ink hover:text-accent-ink dark:hover:text-gold"
                      >
                        {trip.title}
                      </Link>
                      <p className="mt-0.5 truncate text-sm text-ink-secondary">{trip.destination}</p>
                    </div>
                    <Badge
                      tone={
                        trip.status === 'completed'
                          ? 'success'
                          : trip.status === 'upcoming' || trip.status === 'planned'
                            ? 'brand'
                            : 'neutral'
                      }
                      className="shrink-0 capitalize"
                    >
                      {trip.status}
                    </Badge>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {trip.startDate} → {trip.endDate} ({trip.daysCount}d)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {totalTravellers}
                    </span>
                    <span className="font-semibold text-ink">
                      {formatCurrency(trip.totalBudget, trip.currency)}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3.5">
                  <Link to={`/my-trips/${trip.id}`}>
                    <Button variant="secondary" size="sm">
                      <ExternalLink className="h-3.5 w-3.5" />
                      Open
                    </Button>
                  </Link>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={isBusy}
                      aria-label={`Edit ${trip.title}`}
                      onClick={() => setEditingTrip(trip)}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-canvas text-ink-secondary hover:text-ink disabled:opacity-40"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      aria-label={`Duplicate ${trip.title}`}
                      onClick={() => void handleDuplicate(trip)}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-canvas text-ink-secondary hover:text-ink disabled:opacity-40"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      aria-label={`Delete ${trip.title}`}
                      onClick={() => void handleDelete(trip)}
                      className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-border bg-canvas text-danger/80 hover:border-danger/40 hover:bg-danger-soft hover:text-danger disabled:opacity-40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <EditTripModal
        trip={editingTrip}
        onClose={() => setEditingTrip(null)}
        onSaved={invalidateAll}
      />
    </div>
  );
}
