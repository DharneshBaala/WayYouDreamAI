import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  BadgeCheck,
  Hotel,
  Info,
  Loader2,
  MapPin,
  UtensilsCrossed,
} from 'lucide-react';
import type { TripDetailDTO } from '@wayyoudream/shared';
import { Button, Card, EmptyState } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import {
  addSavedPlace,
  fetchPlacesStatus,
  fetchSavedPlaces,
  removeSavedPlace,
  verifyTripPlaces,
} from '@/services/places';
import { PlaceCard } from './PlaceCard';
import { cn } from '@/utils/cn';

interface StayAndEatTabProps {
  trip: TripDetailDTO;
  onTripUpdated: (trip: TripDetailDTO) => void;
}

type CategoryTab = 'hotels' | 'restaurants' | 'attractions';

export function StayAndEatTab({ trip, onTripUpdated }: StayAndEatTabProps) {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const [category, setCategory] = useState<CategoryTab>('hotels');
  const [verifying, setVerifying] = useState(false);

  const statusQuery = useQuery({
    queryKey: ['places-status'],
    queryFn: fetchPlacesStatus,
  });

  const savedQuery = useQuery({
    queryKey: ['saved-places'],
    queryFn: fetchSavedPlaces,
    enabled: isAuthenticated,
  });

  const savedIds = new Set((savedQuery.data ?? []).map((p) => p.placeId));
  const configured = statusQuery.data?.configured ?? false;

  const list =
    category === 'hotels'
      ? trip.hotels
      : category === 'restaurants'
        ? trip.restaurants
        : trip.attractions;

  const handleVerify = async () => {
    setVerifying(true);
    try {
      const result = await verifyTripPlaces(trip.id);
      onTripUpdated({
        ...trip,
        hotels: result.hotels,
        restaurants: result.restaurants,
        attractions: result.attractions,
        itinerary: result.itinerary,
      });
      toast.success(result.message || 'Verified listings loaded for your trip.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to verify places.');
    } finally {
      setVerifying(false);
    }
  };

  const handleToggleSave = async (placeId: string, name: string, formattedAddress?: string) => {
    if (!isAuthenticated) {
      toast.info('Sign in to save favourite places to your account.');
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
          category:
            category === 'hotels'
              ? 'hotel'
              : category === 'restaurants'
                ? 'restaurant'
                : 'attraction',
          location: { formattedAddress },
        });
        toast.success('Saved to favourites.');
      }
      void savedQuery.refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update favourite.');
    }
  };

  return (
    <div className="space-y-6">
      <Card className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <BadgeCheck className="h-4 w-4 text-accent-ink dark:text-gold" />
            <h2 className="font-serif text-xl font-semibold text-ink">
              Real-World Place Verification
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary">
            {configured
              ? 'Fetch Google Places-verified stays, restaurants, and attractions tailored to your dietary and stay preferences.'
              : 'Google Places API key (GOOGLE_MAPS_API_KEY) is not configured yet in server/.env. We never fabricate hotel names, ratings, or live prices.'}
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          disabled={!configured || verifying}
          onClick={() => void handleVerify()}
        >
          {verifying ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <BadgeCheck className="h-4 w-4" />
          )}
          {verifying ? 'Verifying…' : 'Verify Places'}
        </Button>
      </Card>

      {/* Honesty notice */}
      <div className="flex items-center gap-2 rounded-2xl border border-border bg-canvas/80 px-4 py-3 text-xs text-ink-muted">
        <Info className="h-4 w-4 shrink-0 text-accent-ink dark:text-gold" />
        Accommodation listings do not claim live booking availability or live room rates unless a
        connected booking provider confirms them.
      </div>

      {/* Category Switcher */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'hotels' as const, label: 'Hotels & Stays', icon: Hotel, count: trip.hotels.length },
          {
            id: 'restaurants' as const,
            label: 'Restaurants & Dining',
            icon: UtensilsCrossed,
            count: trip.restaurants.length,
          },
          {
            id: 'attractions' as const,
            label: 'Attractions',
            icon: MapPin,
            count: trip.attractions.length,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = category === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setCategory(tab.id)}
              className={cn(
                'inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition-colors sm:text-sm',
                active
                  ? 'border-brand bg-brand text-brand-contrast'
                  : 'border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink',
              )}
            >
              <Icon className="h-4 w-4" />
              {tab.label}
              {tab.count > 0 && <span className="opacity-75">({tab.count})</span>}
            </button>
          );
        })}
      </div>

      {list.length === 0 ? (
        <EmptyState
          title={`No verified ${category} attached yet`}
          description={
            configured
              ? 'Click Verify Places above to pull real-world listings matched to your destination, dietary needs, and accommodation style.'
              : 'Add GOOGLE_MAPS_API_KEY in server/.env and restart the backend to enable live Google Places verification.'
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {list.map((place, idx) => {
            const placeId = place.providerPlaceId || `${category}-${idx}-${place.name}`;
            return (
              <PlaceCard
                key={placeId}
                place={place}
                categoryLabel={category === 'hotels' ? 'Stay' : category === 'restaurants' ? 'Dining' : 'Attraction'}
                showBookingNotice={category === 'hotels'}
                isSaved={savedIds.has(placeId)}
                onToggleSave={() => void handleToggleSave(placeId, place.name, place.formattedAddress)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
