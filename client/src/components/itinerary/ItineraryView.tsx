import { useState } from 'react';
import {
  Info,
  Lightbulb,
  Loader2,
  Plus,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type { ItineraryActivity, ItineraryDay } from '@wayyoudream/shared';
import { Badge, Button, Card } from '@/components/common';
import { ActivityCard } from './ActivityCard';
import { ActivityModal } from './ActivityModal';
import { cn } from '@/utils/cn';

interface ItineraryViewProps {
  days: ItineraryDay[];
  currency: string;
  generalTips: string[];
  isRegeneratingDay: boolean;
  isRegeneratingFull: boolean;
  isSavingEdits: boolean;
  onUpdateDays: (nextDays: ItineraryDay[]) => void;
  onRegenerateDay: (dayNumber: number, instructions?: string) => void;
  onRegenerateFull: () => void;
}

export function ItineraryView({
  days,
  currency,
  generalTips,
  isRegeneratingDay,
  isRegeneratingFull,
  isSavingEdits,
  onUpdateDays,
  onRegenerateDay,
  onRegenerateFull,
}: ItineraryViewProps) {
  const [activeDayNumber, setActiveDayNumber] = useState<number>(days[0]?.dayNumber ?? 1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<ItineraryActivity | null>(null);
  const [regenPromptOpen, setRegenPromptOpen] = useState(false);
  const [regenInstructions, setRegenInstructions] = useState('');

  const activeDay = days.find((d) => d.dayNumber === activeDayNumber) ?? days[0];
  if (!activeDay) return null;

  const replaceActiveDayActivities = (activities: ItineraryActivity[]) => {
    const next = days.map((d) =>
      d.dayNumber === activeDay.dayNumber ? { ...d, activities } : d,
    );
    onUpdateDays(next);
  };

  const handleMove = (index: number, delta: number) => {
    const target = index + delta;
    if (target < 0 || target >= activeDay.activities.length) return;
    const copy = [...activeDay.activities];
    const [item] = copy.splice(index, 1);
    if (!item) return;
    copy.splice(target, 0, item);
    replaceActiveDayActivities(copy);
  };

  const handleSaveActivity = (activity: ItineraryActivity) => {
    const exists = activeDay.activities.some((a) => a.id === activity.id);
    const next = exists
      ? activeDay.activities.map((a) => (a.id === activity.id ? activity : a))
      : [...activeDay.activities, activity];
    replaceActiveDayActivities(next);
  };

  const handleDeleteActivity = (id: string) => {
    replaceActiveDayActivities(activeDay.activities.filter((a) => a.id !== id));
  };

  const handleConfirmRegenDay = () => {
    onRegenerateDay(activeDay.dayNumber, regenInstructions.trim() || undefined);
    setRegenPromptOpen(false);
    setRegenInstructions('');
  };

  return (
    <div className="space-y-6">
      {/* Honesty / Provenance Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-warning/35 bg-warning-soft/75 px-4 py-3 text-xs text-ink-secondary">
        <span className="flex items-center gap-2">
          <Info className="h-4 w-4 shrink-0 text-warning" />
          Activities and cost figures below are AI-generated suggestions and rough estimates. Live
          place verification arrives in Phase 7.
        </span>
        <div className="flex items-center gap-2">
          {isSavingEdits && (
            <span className="inline-flex items-center gap-1 text-ink-muted">
              <Loader2 className="h-3 w-3 animate-spin" /> Saving...
            </span>
          )}
          <Button
            variant="secondary"
            size="sm"
            onClick={onRegenerateFull}
            disabled={isRegeneratingFull || isRegeneratingDay}
          >
            <RefreshCw className={cn('h-3.5 w-3.5', isRegeneratingFull && 'animate-spin')} />
            Regenerate Full Trip
          </Button>
        </div>
      </div>

      {/* Day Tabs */}
      <div
        role="tablist"
        aria-label="Itinerary days"
        className="no-scrollbar flex gap-2 overflow-x-auto pb-1"
      >
        {days.map((day) => {
          const selected = day.dayNumber === activeDay.dayNumber;
          return (
            <button
              key={day.dayNumber}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => {
                setActiveDayNumber(day.dayNumber);
                setRegenPromptOpen(false);
              }}
              className={cn(
                'shrink-0 cursor-pointer rounded-2xl border px-4 py-2.5 text-left transition-all',
                selected
                  ? 'border-brand bg-brand text-brand-contrast shadow-subtle'
                  : 'border-border bg-surface text-ink-secondary hover:border-border-strong hover:text-ink',
              )}
            >
              <span className="block text-[11px] font-semibold uppercase tracking-wider opacity-80">
                Day {day.dayNumber}
              </span>
              {day.date && (
                <span className="block text-xs font-medium">{day.date}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Day Header & Controls */}
      <Card elevated className="p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
          <div>
            <Badge tone="accent" className="mb-2">
              Day {activeDay.dayNumber}
              {activeDay.date ? ` · ${activeDay.date}` : ''}
            </Badge>
            <h3 className="font-serif text-2xl font-semibold text-ink sm:text-3xl">
              {activeDay.title}
            </h3>
            <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-secondary">
              {activeDay.summary}
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setRegenPromptOpen((prev) => !prev)}
              disabled={isRegeneratingDay || isRegeneratingFull}
            >
              {isRegeneratingDay ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Sparkles className="h-3.5 w-3.5 text-accent-ink dark:text-gold" />
              )}
              Regenerate Day
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                setEditingActivity(null);
                setModalOpen(true);
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              Add Activity
            </Button>
          </div>
        </div>

        {regenPromptOpen && (
          <div className="mt-4 rounded-2xl border border-border bg-canvas p-4">
            <label className="block text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Optional instructions for regenerating Day {activeDay.dayNumber}
            </label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={regenInstructions}
                onChange={(e) => setRegenInstructions(e.target.value)}
                placeholder="e.g. Make it more relaxing, add vegetarian dining, focus on nature..."
                className="h-10 flex-1 rounded-xl border border-border bg-surface px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
              />
              <Button variant="primary" size="sm" onClick={handleConfirmRegenDay}>
                Refresh Day
              </Button>
            </div>
          </div>
        )}
      </Card>

      {/* Activity Cards */}
      <div className="space-y-4">
        {activeDay.activities.map((activity, idx) => (
          <ActivityCard
            key={activity.id}
            activity={activity}
            currency={currency}
            isFirst={idx === 0}
            isLast={idx === activeDay.activities.length - 1}
            onMoveUp={() => handleMove(idx, -1)}
            onMoveDown={() => handleMove(idx, 1)}
            onEdit={() => {
              setEditingActivity(activity);
              setModalOpen(true);
            }}
            onDelete={() => handleDeleteActivity(activity.id)}
          />
        ))}
      </div>

      {/* Day & General Tips */}
      {(activeDay.tips.length > 0 || generalTips.length > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          {activeDay.tips.length > 0 && (
            <Card>
              <h4 className="flex items-center gap-2 font-serif text-lg font-semibold text-ink">
                <Lightbulb className="h-4 w-4 text-accent-ink dark:text-gold" />
                Day {activeDay.dayNumber} Tips
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
                {activeDay.tips.map((tip, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-gold">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {generalTips.length > 0 && (
            <Card>
              <h4 className="flex items-center gap-2 font-serif text-lg font-semibold text-ink">
                <Info className="h-4 w-4 text-accent-ink dark:text-gold" />
                Destination &amp; Transport Tips
              </h4>
              <ul className="mt-3 space-y-2 text-sm text-ink-secondary">
                {generalTips.slice(0, 6).map((tip, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-gold">•</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}

      <ActivityModal
        open={modalOpen}
        currency={currency}
        initial={editingActivity}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveActivity}
      />
    </div>
  );
}
