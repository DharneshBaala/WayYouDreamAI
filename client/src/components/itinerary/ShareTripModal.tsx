import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Check,
  Copy,
  Link2,
  Loader2,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { Badge, Button } from '@/components/common';
import { useToast } from '@/hooks/useToast';
import {
  createShareLink,
  fetchShareStatus,
  revokeShareLink,
  type ShareStatus,
} from '@/services/share';

interface ShareTripModalProps {
  open: boolean;
  tripId: string;
  tripTitle: string;
  onClose: () => void;
}

export function ShareTripModal({ open, tripId, tripTitle, onClose }: ShareTripModalProps) {
  const toast = useToast();
  const [status, setStatus] = useState<ShareStatus | null>(null);
  const [visibility, setVisibility] = useState<'public' | 'unlisted' | 'private'>('unlisted');
  const [expiresInDays, setExpiresInDays] = useState<string>('30');
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setGeneratedUrl(null);
    setCopied(false);
    setLoading(true);
    fetchShareStatus(tripId)
      .then((data) => {
        setStatus(data);
        if (data.visibility) setVisibility(data.visibility);
      })
      .catch(() => setStatus(null))
      .finally(() => setLoading(false));
  }, [open, tripId]);

  const handleCreate = async () => {
    setBusy(true);
    try {
      const daysNum = expiresInDays === 'never' ? null : Number(expiresInDays);
      const res = await createShareLink(tripId, { visibility, expiresInDays: daysNum });
      setGeneratedUrl(res.shareUrl);
      setStatus({ active: true, visibility, expiresAt: res.expiresAt });
      toast.success('Shareable link created!');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to create share link.');
    } finally {
      setBusy(false);
    }
  };

  const handleRevoke = async () => {
    setBusy(true);
    try {
      await revokeShareLink(tripId);
      setGeneratedUrl(null);
      setStatus({ active: false, visibility: null, expiresAt: null });
      toast.info('Share link revoked.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to revoke link.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = async () => {
    if (!generatedUrl) return;
    try {
      await navigator.clipboard.writeText(generatedUrl);
      setCopied(true);
      toast.success('Link copied to clipboard.');
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy automatically. Please copy the URL manually.');
    }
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
          <motion.div
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="max-h-[90svh] w-full max-w-md overflow-y-auto rounded-[1.5rem] border border-border bg-surface p-5 shadow-elevated sm:p-6"
          >
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-ink">Share Itinerary</h2>
                <p className="mt-0.5 text-xs text-ink-muted">{tripTitle}</p>
              </div>
              <button
                type="button"
                aria-label="Close modal"
                onClick={onClose}
                className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-8 text-sm text-ink-muted">
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Checking share status…
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between rounded-xl border border-border bg-canvas/70 px-3.5 py-2.5 text-xs">
                  <span className="text-ink-secondary">Current link status</span>
                  <Badge tone={status?.active ? 'success' : 'neutral'}>
                    {status?.active ? `Active (${status.visibility})` : 'Not shared'}
                  </Badge>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Visibility
                    </span>
                    <select
                      value={visibility}
                      onChange={(e) =>
                        setVisibility(e.target.value as 'public' | 'unlisted' | 'private')
                      }
                      className="h-10 w-full rounded-xl border border-border bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none"
                    >
                      <option value="unlisted">Unlisted link</option>
                      <option value="public">Public</option>
                      <option value="private">Private (disabled)</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      Expiration
                    </span>
                    <select
                      value={expiresInDays}
                      onChange={(e) => setExpiresInDays(e.target.value)}
                      className="h-10 w-full rounded-xl border border-border bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none"
                    >
                      <option value="7">7 days</option>
                      <option value="30">30 days</option>
                      <option value="90">90 days</option>
                      <option value="never">Never</option>
                    </select>
                  </label>
                </div>

                {generatedUrl && (
                  <div className="space-y-2 rounded-xl border border-accent/45 bg-accent-soft/45 p-3">
                    <p className="text-[11px] font-semibold text-ink">
                      Copy your link now (only its SHA-256 hash is stored):
                    </p>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        readOnly
                        value={generatedUrl}
                        className="h-9 flex-1 rounded-lg border border-border bg-surface px-2.5 text-xs text-ink"
                      />
                      <Button variant="primary" size="sm" onClick={() => void handleCopy()}>
                        {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      </Button>
                    </div>
                  </div>
                )}

                <p className="flex items-start gap-2 text-[11px] leading-relaxed text-ink-muted">
                  <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-ink dark:text-gold" />
                  Public pages are read-only and never expose your email, user ID, or private
                  account data.
                </p>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-4">
                  {status?.active ? (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => void handleRevoke()}
                    >
                      <Trash2 className="h-3.5 w-3.5 text-danger" />
                      <span className="text-danger">Revoke link</span>
                    </Button>
                  ) : (
                    <span />
                  )}

                  <Button variant="primary" size="sm" disabled={busy} onClick={() => void handleCreate()}>
                    {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Link2 className="h-3.5 w-3.5" />}
                    {status?.active ? 'Generate New Link' : 'Create Share Link'}
                  </Button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
