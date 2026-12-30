import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, X } from 'lucide-react';
import {
  SUPPORTED_CURRENCIES,
  TRIP_STATUSES,
  type TripStatus,
  type TripSummaryDTO,
} from '@wayyoudream/shared';
import { Button } from '@/components/common';
import { updateTripDraft } from '@/services/trips';
import { useToast } from '@/hooks/useToast';

interface EditTripModalProps {
  trip: TripSummaryDTO | null;
  onClose: () => void;
  onSaved: () => void;
}

export function EditTripModal({ trip, onClose, onSaved }: EditTripModalProps) {
  const toast = useToast();
  const [title, setTitle] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [totalBudget, setTotalBudget] = useState(0);
  const [currency, setCurrency] = useState('USD');
  const [status, setStatus] = useState<TripStatus>('draft');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!trip) return;
    setTitle(trip.title);
    setDestination(trip.destination);
    setStartDate(trip.startDate);
    setEndDate(trip.endDate);
    setTotalBudget(trip.totalBudget);
    setCurrency(trip.currency);
    setStatus(trip.status);
    setError(null);
  }, [trip]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!trip) return;
    if (!title.trim() || !destination.trim()) {
      setError('Title and destination are required.');
      return;
    }
    if (endDate < startDate) {
      setError('Return date must be on or after departure date.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await updateTripDraft(trip.id, {
        title: title.trim(),
        destination: destination.trim(),
        startDate,
        endDate,
        totalBudget: Math.max(1, Number(totalBudget) || 1),
        currency,
        status,
      });
      toast.success('Trip details updated.');
      onSaved();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to update trip.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {trip && (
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
              <h2 className="font-serif text-2xl font-semibold text-ink">Edit Trip Details</h2>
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

              <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Trip title
                </span>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </label>

              <label className="block">
                <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Destination
                </span>
                <input
                  type="text"
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Start date
                  </span>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="h-11 w-full rounded-xl border border-border bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    End date
                  </span>
                  <input
                    type="date"
                    min={startDate}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="h-11 w-full rounded-xl border border-border bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Currency
                  </span>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="h-11 w-full rounded-xl border border-border bg-canvas px-2.5 text-sm text-ink focus:border-accent focus:outline-none"
                  >
                    {SUPPORTED_CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Budget
                  </span>
                  <input
                    type="number"
                    min={1}
                    value={totalBudget}
                    onChange={(e) => setTotalBudget(Number(e.target.value))}
                    className="h-11 w-full rounded-xl border border-border bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none"
                  />
                </label>
                <label className="block">
                  <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                    Status
                  </span>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as TripStatus)}
                    className="h-11 w-full rounded-xl border border-border bg-canvas px-2.5 text-sm capitalize text-ink focus:border-accent focus:outline-none"
                  >
                    {TRIP_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-border pt-4">
              <Button variant="ghost" size="sm" onClick={onClose} disabled={saving}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={saving}>
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Save changes
              </Button>
            </div>
          </motion.form>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
