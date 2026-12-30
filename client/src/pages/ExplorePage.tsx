import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowUpRight,
  Compass,
  Heart,
  Info,
  Loader2,
  MapPin,
  Search,
} from 'lucide-react';
import { Badge, Button, Card, Container, ErrorState } from '@/components/common';
import { PlaceCard } from '@/components/places/PlaceCard';
import { POPULAR_DESTINATIONS } from '@/data/landingData';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import {
  addSavedPlace,
  fetchPlacesStatus,
  fetchSavedPlaces,
  removeSavedPlace,
  searchLivePlaces,
} from '@/services/places';
import { formatCurrency } from '@/utils/currency';
import { cn } from '@/utils/cn';

const REGIONS = ['All', 'Europe', 'Asia-Pacific', 'Africa & Middle East'] as const;

export function ExplorePage() {
  const { isAuthenticated } = useAuth();
  const toast = useToast();

  const [region, setRegion] = useState<(typeof REGIONS)[number]>('All');
  const [searchInput, setSearchInput] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState('');
  const [searchType, setSearchType] = useState<'destination' | 'attraction' | 'restaurant' | 'hotel'>('destination');

  const statusQuery = useQuery({
    queryKey: ['places-status'],
    queryFn: fetchPlacesStatus,
  });

  const savedQuery = useQuery({
    queryKey: ['saved-places'],
    queryFn: fetchSavedPlaces,
    enabled: isAuthenticated,
  });

  const liveSearchQuery = useQuery({
    queryKey: ['places-search', submittedQuery, searchType],
    queryFn: () => searchLivePlaces({ query: submittedQuery, type: searchType }),
    enabled: Boolean(submittedQuery) && Boolean(statusQuery.data?.configured),
    retry: 0,
  });

  const placesConfigured = statusQuery.data?.configured ?? false;
  const savedIds = new Set((savedQuery.data ?? []).map((p) => p.placeId));

  const curated = POPULAR_DESTINATIONS.filter((d) => {
    const matchesRegion = region === 'All' || d.region === region;
    const matchesText =
      !searchInput.trim() ||
      `${d.name} ${d.country} ${d.description}`.toLowerCase().includes(searchInput.toLowerCase());
    return matchesRegion && matchesText;
  });

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = searchInput.trim();
    if (!cleaned) {
      setSubmittedQuery('');
      return;
    }
    if (placesConfigured) {
      setSubmittedQuery(cleaned);
    }
  };

  const handleToggleFavourite = async (placeId: string, name: string, country?: string, imageUrl?: string) => {
    if (!isAuthenticated) {
      toast.info('Sign in to save favourite destinations to your dashboard.');
      return;
    }
    try {
      if (savedIds.has(placeId)) {
        await removeSavedPlace(placeId);
        toast.info('Removed from favourites.');
      } else {
        await addSavedPlace({
          placeId,
          name,
          category: 'destination',
          location: { country },
          imageUrl,
        });
        toast.success(`${name} saved to your favourites.`);
      }
      void savedQuery.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to update favourites.');
    }
  };

  return (
    <Container className="pb-24 pt-28 sm:pt-32">
      <div className="max-w-3xl">
        <Badge tone="accent" className="mb-3">
          <Compass className="h-3.5 w-3.5" />
          Worldwide Discovery
        </Badge>
        <h1 className="text-3xl font-semibold text-ink sm:text-5xl">
          Explore Destinations Worldwide
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-ink-secondary sm:text-base">
          Browse curated global destinations or search real places, hotels, restaurants, and
          landmarks via Google Places when configured.
        </p>
      </div>

      {/* Search Bar */}
      <Card elevated className="mt-8 p-4 sm:p-5">
        <form onSubmit={handleSearch} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => {
                setSearchInput(e.target.value);
                if (!e.target.value.trim()) setSubmittedQuery('');
              }}
              placeholder="Search any city, attraction, restaurant, or hotel worldwide..."
              className="h-12 w-full rounded-xl border border-border bg-canvas pl-10 pr-4 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
            />
          </div>
          <select
            aria-label="Place category"
            value={searchType}
            onChange={(e) =>
              setSearchType(e.target.value as 'destination' | 'attraction' | 'restaurant' | 'hotel')
            }
            className="h-12 rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
          >
            <option value="destination">Destinations</option>
            <option value="attraction">Attractions</option>
            <option value="restaurant">Restaurants</option>
            <option value="hotel">Hotels &amp; Stays</option>
          </select>
          <Button type="submit" variant="primary" className="h-12 px-6">
            {liveSearchQuery.isFetching ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              'Search'
            )}
          </Button>
        </form>

        {!placesConfigured && (
          <p className="mt-3 flex items-center gap-1.5 text-xs text-ink-muted">
            <Info className="h-3.5 w-3.5 shrink-0 text-accent-ink dark:text-gold" />
            Live Google Places search activates once <code>GOOGLE_MAPS_API_KEY</code> is added to{' '}
            <code>server/.env</code>. Filtering curated global destinations below in the meantime.
          </p>
        )}
      </Card>

      {/* Live Google Places Results */}
      {submittedQuery && placesConfigured && (
        <section className="mt-10 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold text-ink">
              Verified Results for “{submittedQuery}”
            </h2>
            <Button variant="ghost" size="sm" onClick={() => setSubmittedQuery('')}>
              Clear
            </Button>
          </div>

          {liveSearchQuery.isLoading ? (
            <div className="flex items-center gap-2 py-8 text-sm text-ink-muted">
              <Loader2 className="h-4 w-4 animate-spin" /> Searching verified listings…
            </div>
          ) : liveSearchQuery.isError ? (
            <ErrorState
              title="Search unavailable"
              description={
                liveSearchQuery.error instanceof Error
                  ? liveSearchQuery.error.message
                  : 'Unable to query Google Places right now.'
              }
            />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {(liveSearchQuery.data ?? []).map((place, idx) => {
                const pid = place.providerPlaceId || `live-${idx}-${place.name}`;
                return (
                  <PlaceCard
                    key={pid}
                    place={place}
                    categoryLabel={searchType}
                    isSaved={savedIds.has(pid)}
                    showBookingNotice={searchType === 'hotel'}
                    onToggleSave={() =>
                      void handleToggleFavourite(pid, place.name, place.country)
                    }
                  />
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Curated Worldwide Destinations Grid */}
      <section className="mt-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold text-ink sm:text-3xl">
              Curated Global Destinations
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Editorial showcase with approximate daily budget estimates (USD).
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {REGIONS.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRegion(r)}
                className={cn(
                  'cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                  region === r
                    ? 'border-brand bg-brand text-brand-contrast'
                    : 'border-border bg-surface text-ink-secondary hover:border-border-strong',
                )}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {curated.map((dest) => {
            const favId = `dest-${dest.id}`;
            const isSaved = savedIds.has(favId);
            return (
              <article
                key={dest.id}
                className="flex flex-col overflow-hidden rounded-[1.5rem] border border-border bg-surface shadow-subtle"
              >
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={dest.image}
                    alt={`${dest.name}, ${dest.country}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label={isSaved ? 'Remove from favourites' : 'Save destination'}
                    onClick={() =>
                      void handleToggleFavourite(favId, `${dest.name}, ${dest.country}`, dest.country, dest.image)
                    }
                    className={cn(
                      'absolute right-3 top-3 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full backdrop-blur-sm transition-colors',
                      isSaved
                        ? 'bg-danger text-white'
                        : 'bg-forest-dark/65 text-white hover:bg-forest-dark',
                    )}
                  >
                    <Heart className={cn('h-4 w-4', isSaved && 'fill-current')} />
                  </button>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <p className="flex items-center gap-1 text-xs font-medium text-accent-ink dark:text-gold">
                    <MapPin className="h-3.5 w-3.5" />
                    {dest.country}
                  </p>
                  <h3 className="mt-0.5 font-serif text-2xl font-semibold text-ink">{dest.name}</h3>
                  <p className="mt-2 flex-1 text-sm text-ink-secondary">{dest.description}</p>

                  <div className="mt-4 flex items-center justify-between border-t border-border pt-4">
                    <span className="text-xs text-ink-muted">
                      Est. ~<strong className="text-ink">{formatCurrency(dest.estimatedDailyUsd, 'USD')}</strong>/day
                    </span>
                    <Link
                      to={`/plan?destination=${encodeURIComponent(`${dest.name}, ${dest.country}`)}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-forest hover:text-accent-ink dark:text-gold"
                    >
                      Plan trip
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </Container>
  );
}
