import {
  ArrowDown,
  ArrowUp,
  Clock,
  MapPin,
  Pencil,
  Route,
  Sparkles,
  Trash2,
  UserCheck,
  Wallet,
} from 'lucide-react';
import type { ItineraryActivity } from '@wayyoudream/shared';
import { Badge } from '@/components/common';
import { formatCurrency } from '@/utils/currency';
import { cn } from '@/utils/cn';

interface ActivityCardProps {
  activity: ItineraryActivity;
  currency: string;
  isFirst: boolean;
  isLast: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

const SLOT_BADGES: Record<ItineraryActivity['slot'], string> = {
  morning: 'bg-accent-soft text-accent-ink dark:text-gold',
  afternoon: 'bg-brand-soft text-forest dark:text-gold',
  evening: 'bg-forest text-gold dark:bg-[#23433D]',
  night: 'bg-charcoal text-ivory dark:bg-black/40',
};

function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const hrs = Math.floor(minutes / 60);
  const rem = minutes % 60;
  return rem === 0 ? `${hrs} hr${hrs > 1 ? 's' : ''}` : `${hrs}h ${rem}m`;
}

export function ActivityCard({
  activity,
  currency,
  isFirst,
  isLast,
  onMoveUp,
  onMoveDown,
  onEdit,
  onDelete,
}: ActivityCardProps) {
  const isVerified = activity.source === 'provider_verified';
  const isUserAdded = activity.source === 'user_added';

  return (
    <article className="group rounded-2xl border border-border bg-surface p-5 shadow-subtle transition-colors hover:border-border-strong">
      {activity.travelTimeFromPrevMinutes && activity.travelTimeFromPrevMinutes > 0 && !isFirst && (
        <div className="mb-3 inline-flex items-center gap-1.5 rounded-full bg-canvas px-2.5 py-1 text-[11px] font-medium text-ink-muted">
          <Route className="h-3 w-3 text-accent-ink dark:text-gold" />
          ~{activity.travelTimeFromPrevMinutes} min travel from previous stop
        </div>
      )}

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn(
                'inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize',
                SLOT_BADGES[activity.slot],
              )}
            >
              {activity.slot}
            </span>
            {activity.suggestedStartTime && (
              <span className="text-xs font-semibold text-ink-muted">
                {activity.suggestedStartTime}
              </span>
            )}
            <Badge tone="neutral" className="px-2.5 py-0.5 text-[11px] capitalize">
              {activity.category}
            </Badge>
            <Badge
              tone={isVerified ? 'success' : isUserAdded ? 'brand' : 'warning'}
              className="px-2.5 py-0.5 text-[10px]"
            >
              {isVerified ? (
                <>
                  <UserCheck className="h-3 w-3" /> Verified
                </>
              ) : isUserAdded ? (
                'Custom Activity'
              ) : (
                <>
                  <Sparkles className="h-3 w-3" /> AI Suggestion
                </>
              )}
            </Badge>
          </div>

          <h4 className="mt-2.5 font-serif text-xl font-semibold text-ink">{activity.title}</h4>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
            {activity.description}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-muted">
            {activity.place?.name && (
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-accent-ink dark:text-gold" />
                {activity.place.name}
              </span>
            )}
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {formatDuration(activity.durationMinutes)}
            </span>
            {activity.estimatedCost && (
              <span className="inline-flex items-center gap-1 font-medium text-ink">
                <Wallet className="h-3.5 w-3.5 text-accent-ink dark:text-gold" />
                {activity.estimatedCost.amount === 0
                  ? 'Free (Est.)'
                  : `Est. ${formatCurrency(activity.estimatedCost.amount, activity.estimatedCost.currency || currency)}`}
              </span>
            )}
          </div>

          {activity.notes && (
            <p className="mt-3 rounded-xl border border-border bg-canvas/70 px-3 py-2 text-xs text-ink-secondary">
              <strong className="text-ink">Note:</strong> {activity.notes}
            </p>
          )}
        </div>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1.5 self-end sm:gap-1 sm:self-start">
          <button
            type="button"
            disabled={isFirst}
            onClick={onMoveUp}
            aria-label="Move activity earlier"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-canvas text-ink-secondary hover:text-ink disabled:cursor-not-allowed disabled:opacity-35 sm:h-8 sm:w-8"
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={isLast}
            onClick={onMoveDown}
            aria-label="Move activity later"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-canvas text-ink-secondary hover:text-ink disabled:cursor-not-allowed disabled:opacity-35 sm:h-8 sm:w-8"
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onEdit}
            aria-label="Edit activity"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-canvas text-ink-secondary hover:text-ink sm:h-8 sm:w-8"
          >
            <Pencil className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label="Remove activity"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-canvas text-danger/80 hover:border-danger/40 hover:bg-danger-soft hover:text-danger sm:h-8 sm:w-8"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
}
