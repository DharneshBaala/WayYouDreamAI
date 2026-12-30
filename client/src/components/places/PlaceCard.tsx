import { useState } from 'react';
import {
  BadgeCheck,
  Clock,
  ExternalLink,
  Heart,
  MapPin,
  Phone,
  Sparkles,
  Star,
} from 'lucide-react';
import type { PlaceReference } from '@wayyoudream/shared';
import { Badge } from '@/components/common';
import { cn } from '@/utils/cn';

interface PlaceCardProps {
  place: PlaceReference;
  categoryLabel?: string;
  isSaved?: boolean;
  onToggleSave?: () => void;
  showBookingNotice?: boolean;
}

export function PlaceCard({
  place,
  categoryLabel,
  isSaved = false,
  onToggleSave,
  showBookingNotice = false,
}: PlaceCardProps) {
  const [hoursOpen, setHoursOpen] = useState(false);
  const isVerified = place.source === 'provider_verified';

  return (
    <article className="flex h-full flex-col rounded-2xl border border-border bg-surface p-5 shadow-subtle transition-colors hover:border-border-strong">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone={isVerified ? 'success' : 'warning'} className="px-2.5 py-0.5 text-[10px]">
            {isVerified ? (
              <>
                <BadgeCheck className="h-3 w-3" /> Verified Listing
              </>
            ) : (
              <>
                <Sparkles className="h-3 w-3" /> AI Suggestion
              </>
            )}
          </Badge>
          {categoryLabel && (
            <Badge tone="neutral" className="px-2.5 py-0.5 text-[10px] capitalize">
              {categoryLabel}
            </Badge>
          )}
        </div>

        {onToggleSave && (
          <button
            type="button"
            onClick={onToggleSave}
            aria-label={isSaved ? 'Remove from favourites' : 'Save to favourites'}
            className={cn(
              'inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full border transition-colors',
              isSaved
                ? 'border-danger/30 bg-danger-soft text-danger'
                : 'border-border bg-canvas text-ink-muted hover:text-ink',
            )}
          >
            <Heart className={cn('h-4 w-4', isSaved && 'fill-current')} />
          </button>
        )}
      </div>

      <h4 className="mt-3 font-serif text-xl font-semibold text-ink">{place.name}</h4>

      {isVerified && typeof place.rating === 'number' && (
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-ink-secondary">
          <Star className="h-3.5 w-3.5 fill-gold text-gold" />
          <span className="font-semibold text-ink">{place.rating.toFixed(1)}</span>
          {place.userRatingsTotal !== undefined && (
            <span className="text-ink-muted">
              ({place.userRatingsTotal.toLocaleString()} reviews)
            </span>
          )}
        </div>
      )}

      {place.formattedAddress && (
        <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-ink-secondary">
          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-ink dark:text-gold" />
          <span>{place.formattedAddress}</span>
        </p>
      )}

      {place.phoneNumber && (
        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-ink-muted">
          <Phone className="h-3.5 w-3.5" />
          {place.phoneNumber}
        </p>
      )}

      {place.openingHoursText && place.openingHoursText.length > 0 && (
        <div className="mt-3">
          <button
            type="button"
            onClick={() => setHoursOpen((p) => !p)}
            className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-forest hover:underline dark:text-gold"
          >
            <Clock className="h-3.5 w-3.5" />
            {hoursOpen ? 'Hide opening hours' : 'View verified opening hours'}
          </button>
          {hoursOpen && (
            <ul className="mt-2 space-y-0.5 rounded-xl bg-canvas p-3 text-[11px] text-ink-secondary">
              {place.openingHoursText.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
        </div>
      )}

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-4">
        {place.website ? (
          <a
            href={place.website}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-semibold text-forest hover:underline dark:text-gold"
          >
            Official site
            <ExternalLink className="h-3 w-3" />
          </a>
        ) : (
          <span />
        )}
        {showBookingNotice && (
          <span className="text-[10px] text-ink-muted">
            Availability &amp; live pricing not confirmed for booking
          </span>
        )}
      </div>
    </article>
  );
}
