import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  BookmarkPlus,
  Calendar,
  Clock,
  FileDown,
  Loader2,
  MapPin,
  Share2,
  Sparkles,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react';
import type { ItineraryDay } from '@wayyoudream/shared';
import {
  Badge,
  Button,
  Card,
  Container,
  EmptyState,
  ErrorState,
  Skeleton,
} from '@/components/common';
import { BudgetTab } from '@/components/budget/BudgetTab';
import { ItineraryView } from '@/components/itinerary';
import { ShareTripModal } from '@/components/itinerary/ShareTripModal';
import { StayAndEatTab } from '@/components/places/StayAndEatTab';
import { TravelChatPanel } from '@/components/planner/TravelChatPanel';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import {
  generateTripItinerary,
  regenerateTripDay,
  saveTripItinerary,
} from '@/services/ai';
import { getTripPdfDownloadUrl } from '@/services/share';
import { claimGuestTripsToAccount, deleteTripById, fetchTripById } from '@/services/trips';
import { formatCurrency } from '@/utils/currency';
import { formatSlugLabel } from '@/utils/labels';
import { cn } from '@/utils/cn';

type WorkspaceTab = 'overview' | 'itinerary' | 'assistant' | 'stays' | 'budget';

const TABS: { id: WorkspaceTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'itinerary', label: 'Itinerary' },
  { id: 'assistant', label: 'AI Assistant' },
  { id: 'stays', label: 'Stay & Eat' },
  { id: 'budget', label: 'Budget' },
];

export function TripDraftPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const toast = useToast();
  const { isAuthenticated } = useAuth();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>('overview');
  const [deleting, setDeleting] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [generatingFull, setGeneratingFull] = useState(false);
  const [regeneratingDay, setRegeneratingDay] = useState(false);
  const [savingEdits, setSavingEdits] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['trip-detail', id],
    queryFn: () => fetchTripById(id),
    enabled: Boolean(id),
  });

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      await deleteTripById(id);
      toast.info('Trip deleted.');
      navigate(isAuthenticated ? '/my-trips' : '/plan', { replace: true });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to delete trip.');
      setDeleting(false);
    }
  };

  const handleClaim = async () => {
    setClaiming(true);
    try {
      await claimGuestTripsToAccount();
      await queryClient.invalidateQueries({ queryKey: ['trip-detail', id] });
      toast.success('Trip saved permanently to your account.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save trip to account.');
    } finally {
      setClaiming(false);
    }
  };

  const handleGenerateFull = async () => {
    if (!id) return;
    setAiError(null);
    setGeneratingFull(true);
    try {
      const { trip, message } = await generateTripItinerary(id);
      queryClient.setQueryData(['trip-detail', id], trip);
      toast.success(message || 'Your itinerary is ready!');
      setActiveTab('itinerary');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to generate itinerary.';
      setAiError(msg);
      toast.error(msg);
    } finally {
      setGeneratingFull(false);
    }
  };

  const handleRegenerateDay = async (dayNumber: number, instructions?: string) => {
    if (!id) return;
    setAiError(null);
    setRegeneratingDay(true);
    try {
      const { trip, message } = await regenerateTripDay(id, dayNumber, instructions);
      queryClient.setQueryData(['trip-detail', id], trip);
      toast.success(message || `Day ${dayNumber} updated!`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to regenerate day.';
      setAiError(msg);
      toast.error(msg);
    } finally {
      setRegeneratingDay(false);
    }
  };

  const handleUpdateDays = async (nextDays: ItineraryDay[]) => {
    if (!id || !query.data) return;
    const previous = query.data;
    queryClient.setQueryData(['trip-detail', id], { ...previous, itinerary: nextDays });
    setSavingEdits(true);
    try {
      const updated = await saveTripItinerary(id, nextDays);
      queryClient.setQueryData(['trip-detail', id], updated);
      toast.success('Itinerary updated.');
    } catch (err) {
      queryClient.setQueryData(['trip-detail', id], previous);
      toast.error(err instanceof Error ? err.message : 'Could not save itinerary edit.');
    } finally {
      setSavingEdits(false);
    }
  };

  if (query.isLoading) {
    return (
      <Container className="max-w-5xl pb-20 pt-28 sm:pt-32">
        <Skeleton className="h-10 w-72" />
        <Skeleton className="mt-6 h-56 w-full rounded-2xl" />
      </Container>
    );
  }

  if (query.isError || !query.data) {
    return (
      <Container className="max-w-3xl pb-20 pt-28 sm:pt-32">
        <ErrorState
          title="Trip unavailable"
          description={
            query.error instanceof Error
              ? query.error.message
              : 'This trip may have expired or belongs to another session.'
          }
          action={
            <Link to="/plan">
              <Button variant="primary">Create a new trip</Button>
            </Link>
          }
        />
      </Container>
    );
  }

  const trip = query.data;
  const totalTravellers = trip.travellers.adults + trip.travellers.children;
  const dailyBudget = trip.durationDays > 0 ? trip.totalBudget / trip.durationDays : 0;
  const hasItinerary = trip.itinerary.length > 0;

  return (
    <Container className="max-w-5xl pb-24 pt-28 sm:pt-32">
      {/* Top Bar */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          to={isAuthenticated ? '/dashboard' : '/plan'}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-secondary hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" />
          {isAuthenticated ? 'Back to dashboard' : 'Back to planner'}
        </Link>

        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={trip.isGuest ? 'warning' : 'success'}>
            {trip.isGuest ? 'Temporary Guest Draft' : 'Saved to Account'}
          </Badge>
          <Badge tone="brand">{trip.status}</Badge>
          <a href={getTripPdfDownloadUrl(trip.id)} target="_blank" rel="noopener noreferrer">
            <Button variant="secondary" size="sm">
              <FileDown className="h-3.5 w-3.5" />
              Export PDF
            </Button>
          </a>
          {isAuthenticated && !trip.isGuest && (
            <Button variant="secondary" size="sm" onClick={() => setShareOpen(true)}>
              <Share2 className="h-3.5 w-3.5" />
              Share
            </Button>
          )}
          <Button variant="ghost" size="sm" onClick={() => void handleDelete()} disabled={deleting}>
            <Trash2 className="h-4 w-4 text-danger" />
            <span className="text-danger">Delete</span>
          </Button>
        </div>
      </div>

      {/* Trip Header */}
      <Card elevated className="p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-accent-ink dark:text-gold">
              <MapPin className="h-3.5 w-3.5" />
              {trip.destination}
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-ink sm:text-4xl">{trip.title}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {trip.startDate} → {trip.endDate} ({trip.durationDays} days)
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {totalTravellers} traveller{totalTravellers === 1 ? '' : 's'}
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-ink">
                <Wallet className="h-3.5 w-3.5 text-accent-ink dark:text-gold" />
                {formatCurrency(trip.totalBudget, trip.currency)}
              </span>
            </div>
          </div>

          {!hasItinerary && (
            <Button
              variant="accent"
              size="lg"
              onClick={() => void handleGenerateFull()}
              disabled={generatingFull}
            >
              {generatingFull ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {generatingFull ? 'Generating...' : 'Generate My Trip'}
            </Button>
          )}
        </div>

        {/* Workspace Section Tabs */}
        <div
          role="tablist"
          aria-label="Trip sections"
          className="no-scrollbar mt-6 flex gap-1.5 overflow-x-auto border-t border-border pt-4"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'shrink-0 cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm',
                  active
                    ? 'bg-brand text-brand-contrast shadow-subtle'
                    : 'text-ink-secondary hover:bg-brand-soft hover:text-ink',
                )}
              >
                {tab.label}
                {tab.id === 'itinerary' && hasItinerary && (
                  <span className="ml-1.5 opacity-80">({trip.itinerary.length}d)</span>
                )}
              </button>
            );
          })}
        </div>
      </Card>

      {/* AI Generation Error Notice */}
      {aiError && (
        <div
          role="alert"
          className="mt-6 rounded-2xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          {aiError}
        </div>
      )}

      {/* Animated Generation Loading State */}
      {generatingFull && (
        <Card elevated className="mt-6 space-y-4 p-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent-ink dark:text-gold">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-ink">
            Crafting your personalized {trip.durationDays}-day itinerary…
          </h2>
          <p className="mx-auto max-w-md text-sm text-ink-secondary">
            Pacing realistic mornings, afternoons, evenings, travel times, and dietary-aware dining
            ideas for {trip.destination}. This usually takes 10–25 seconds.
          </p>
          <div className="mx-auto grid max-w-2xl gap-3 pt-2 sm:grid-cols-3">
            <Skeleton className="h-20 rounded-xl" />
            <Skeleton className="h-20 rounded-xl" />
            <Skeleton className="h-20 rounded-xl" />
          </div>
        </Card>
      )}

      {/* Guest Save-to-Account Prompt */}
      {trip.isGuest && !generatingFull && (
        <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-accent/40 bg-accent-soft/50 p-5 sm:flex-row sm:items-center">
          <div>
            <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
              <Clock className="h-4 w-4 text-accent-ink dark:text-gold" />
              Save this trip permanently
            </p>
            <p className="mt-1 text-xs text-ink-secondary">
              {trip.expiresAt
                ? `Guest draft expires ${new Date(trip.expiresAt).toLocaleString()}. `
                : 'Guest drafts expire after 24 hours. '}
              Sign in or create a free account to transfer it automatically.
            </p>
          </div>
          {isAuthenticated ? (
            <Button variant="primary" size="sm" onClick={() => void handleClaim()} disabled={claiming}>
              <BookmarkPlus className="h-4 w-4" />
              Save to My Account
            </Button>
          ) : (
            <div className="flex shrink-0 gap-2">
              <Link to={`/login?redirect=${encodeURIComponent(`/trip/${trip.id}`)}`}>
                <Button variant="secondary" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link to={`/register?redirect=${encodeURIComponent(`/trip/${trip.id}`)}`}>
                <Button variant="primary" size="sm">
                  <BookmarkPlus className="h-4 w-4" />
                  Save Trip
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}

      {/* Active Tab Content */}
      {!generatingFull && (
        <div className="mt-6">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {trip.overview && (
                <Card elevated>
                  <h2 className="text-2xl font-semibold text-ink">Trip Overview</h2>
                  <p className="mt-2 text-sm leading-relaxed text-ink-secondary sm:text-base">
                    {trip.overview}
                  </p>
                </Card>
              )}

              <div className="grid gap-4 sm:grid-cols-3">
                <Card className="p-5">
                  <span className="text-xs text-ink-muted">Budget target</span>
                  <p className="mt-1 font-serif text-2xl font-semibold text-ink">
                    {formatCurrency(trip.totalBudget, trip.currency)}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    ~{formatCurrency(Math.round(dailyBudget), trip.currency)} / day
                  </p>
                </Card>
                <Card className="p-5">
                  <span className="text-xs text-ink-muted">Travel styles</span>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    {trip.preferences.travelStyles.map(formatSlugLabel).join(', ')}
                  </p>
                </Card>
                <Card className="p-5">
                  <span className="text-xs text-ink-muted">Dining &amp; transit</span>
                  <p className="mt-1 text-sm font-semibold text-ink">
                    {trip.preferences.dietaryPreferences.map(formatSlugLabel).join(', ')}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {trip.preferences.transportationModes.map(formatSlugLabel).join(', ')}
                  </p>
                </Card>
              </div>

              {trip.preferences.additionalRequirements && (
                <Card>
                  <h3 className="text-lg font-semibold text-ink">Your Notes &amp; Requirements</h3>
                  <p className="mt-2 text-sm text-ink-secondary">
                    {trip.preferences.additionalRequirements}
                  </p>
                </Card>
              )}

              {!hasItinerary && (
                <div className="flex flex-col justify-between gap-4 rounded-2xl bg-forest p-6 text-ivory sm:flex-row sm:items-center dark:bg-[#132925]">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gold">
                      Powered by Gemini AI
                    </p>
                    <h2 className="mt-1 font-serif text-2xl font-semibold text-white">
                      Ready to generate your day-by-day itinerary
                    </h2>
                    <p className="mt-1 text-sm text-ivory/80">
                      Every generated activity is validated against our shared schema and clearly
                      labelled as an AI suggestion with estimated costs.
                    </p>
                  </div>
                  <Button variant="accent" size="md" onClick={() => void handleGenerateFull()}>
                    <Sparkles className="h-4 w-4" />
                    Generate My Trip
                  </Button>
                </div>
              )}
            </div>
          )}

          {activeTab === 'itinerary' &&
            (hasItinerary ? (
              <ItineraryView
                days={trip.itinerary}
                currency={trip.currency}
                generalTips={trip.generalTips}
                isRegeneratingDay={regeneratingDay}
                isRegeneratingFull={generatingFull}
                isSavingEdits={savingEdits}
                onUpdateDays={(nextDays) => void handleUpdateDays(nextDays)}
                onRegenerateDay={(dayNum, notes) => void handleRegenerateDay(dayNum, notes)}
                onRegenerateFull={() => void handleGenerateFull()}
              />
            ) : (
              <EmptyState
                title="No itinerary generated yet"
                description="Click Generate My Trip to build a structured, realistically paced day-by-day schedule for your journey."
                action={
                  <Button variant="primary" onClick={() => void handleGenerateFull()}>
                    <Sparkles className="h-4 w-4" />
                    Generate My Trip
                  </Button>
                }
              />
            ))}

          {activeTab === 'assistant' && (
            <TravelChatPanel
              tripId={trip.id}
              tripTitle={trip.title}
              onTripUpdated={(updated) => queryClient.setQueryData(['trip-detail', id], updated)}
            />
          )}

          {activeTab === 'stays' && (
            <StayAndEatTab
              trip={trip}
              onTripUpdated={(updated) => queryClient.setQueryData(['trip-detail', id], updated)}
            />
          )}

          {activeTab === 'budget' && (
            <BudgetTab
              trip={trip}
              onTripUpdated={(updated) => queryClient.setQueryData(['trip-detail', id], updated)}
            />
          )}
        </div>
      )}

      <ShareTripModal
        open={shareOpen}
        tripId={trip.id}
        tripTitle={trip.title}
        onClose={() => setShareOpen(false)}
      />
    </Container>
  );
}
