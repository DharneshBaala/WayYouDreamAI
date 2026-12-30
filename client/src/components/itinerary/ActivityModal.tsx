import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import type { ItineraryActivity } from '@wayyoudream/shared';
import { Button } from '@/components/common';

interface ActivityModalProps {
  open: boolean;
  currency: string;
  initial?: ItineraryActivity | null;
  onClose: () => void;
  onSave: (activity: ItineraryActivity) => void;
}

export function ActivityModal({
  open,
  currency,
  initial,
  onClose,
  onSave,
}: ActivityModalProps) {
  const [slot, setSlot] = useState<ItineraryActivity['slot']>('morning');
  const [title, setTitle] = useState('');
  const [placeName, setPlaceName] = useState('');
  const [category, setCategory] = useState('attraction');
  const [suggestedStartTime, setSuggestedStartTime] = useState('10:00');
  const [durationMinutes, setDurationMinutes] = useState(90);
  const [estimatedCost, setEstimatedCost] = useState(0);
  const [description, setDescription] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setSlot(initial?.slot ?? 'afternoon');
    setTitle(initial?.title ?? '');
    setPlaceName(initial?.place?.name ?? '');
    setCategory(initial?.category ?? 'attraction');
    setSuggestedStartTime(initial?.suggestedStartTime ?? '10:00');
    setDurationMinutes(initial?.durationMinutes ?? 90);
    setEstimatedCost(initial?.estimatedCost?.amount ?? 0);
    setDescription(initial?.description ?? '');
    setNotes(initial?.notes ?? '');
    setError(null);
  }, [open, initial]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Activity title is required.');
      return;
    }
    const id = initial?.id ?? `act-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    onSave({
      id,
      slot,
      title: title.trim(),
      description: description.trim() || 'Custom activity added to your trip plan.',
      category: category.trim() || 'attraction',
      suggestedStartTime: suggestedStartTime.trim() || undefined,
      durationMinutes: Math.max(15, Math.min(720, Number(durationMinutes) || 60)),
      travelTimeFromPrevMinutes: initial?.travelTimeFromPrevMinutes,
      estimatedCost: {
        amount: Math.max(0, Number(estimatedCost) || 0),
        currency: initial?.estimatedCost?.currency || currency,
        confidence: initial?.source === 'ai_suggestion' ? initial.estimatedCost?.confidence ?? 'estimated' : 'estimated',
        notes: initial?.estimatedCost?.notes ?? 'User-entered estimate',
      },
      place: placeName.trim()
        ? {
            ...(initial?.place ?? {}),
            name: placeName.trim(),
            source: initial?.place?.source ?? 'user_added',
          }
        : initial?.place,
      notes: notes.trim() || undefined,
      source: initial ? initial.source : 'user_added',
    });
    onClose();
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-forest-dark/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <motion.form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="max-h-[90svh] w-full max-w-lg overflow-y-auto rounded-[1.5rem] border border-border bg-surface p-5 shadow-elevated sm:p-6"
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-serif text-2xl font-semibold text-ink">
                {initial ? 'Edit Activity' : 'Add Activity'}
              </h3>
              <button
                type="button"
                aria-label="Close modal"
                onClick={onClose}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              {error && (
                <p role="alert" className="rounded-xl bg-danger-soft px-3 py-2 text-xs text-danger">
                  {error}
                </p>
              )}

              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Sunset walk along the promenade"
                  className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Time slot
                  </span>
                  <select
                    value={slot}
                    onChange={(e) => setSlot(e.target.value as ItineraryActivity['slot'])}
                    className="h-11 w-full rounded-xl border border-border bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none"
                  >
                    <option value="morning">Morning</option>
                    <option value="afternoon">Afternoon</option>
                    <option value="evening">Evening</option>
                    <option value="night">Night</option>
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Start time
                  </span>
                  <input
                    type="text"
                    value={suggestedStartTime}
                    onChange={(e) => setSuggestedStartTime(e.target.value)}
                    placeholder="10:00"
                    className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Place / District
                  </span>
                  <input
                    type="text"
                    value={placeName}
                    onChange={(e) => setPlaceName(e.target.value)}
                    placeholder="Old Town"
                    className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Category
                  </span>
                  <input
                    type="text"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="attraction, dining..."
                    className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Duration (min)
                  </span>
                  <input
                    type="number"
                    min={15}
                    max={720}
                    step={15}
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(Number(e.target.value))}
                    className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </label>

                <label className="block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Est. cost ({currency})
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={5}
                    value={estimatedCost}
                    onChange={(e) => setEstimatedCost(Number(e.target.value))}
                    className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </label>
              </div>

              <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Description
                </span>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-border bg-canvas p-3 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Personal notes
                </span>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Book window table, bring comfortable shoes..."
                  className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </label>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4">
              <Button variant="ghost" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                {initial ? 'Save changes' : 'Add activity'}
              </Button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
