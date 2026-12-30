import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Check,
  Loader2,
  Send,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import type { ConversationMessage, TripDetailDTO } from '@wayyoudream/shared';
import { Badge, Button, Skeleton } from '@/components/common';
import { useToast } from '@/hooks/useToast';
import {
  decideProposedChange,
  fetchConversation,
  sendChatMessage,
} from '@/services/ai';
import { formatSlugLabel } from '@/utils/labels';
import { cn } from '@/utils/cn';

interface TravelChatPanelProps {
  tripId?: string;
  tripTitle?: string;
  onTripUpdated?: (trip: TripDetailDTO) => void;
  className?: string;
}

const TRIP_STARTER_PROMPTS = [
  'Can you make this trip cheaper?',
  'Add more relaxing outdoor activities',
  'Suggest vegetarian-friendly dining options',
  'Make Day 1 lighter with less transit',
  'Add another day to this itinerary',
];

const GENERAL_STARTER_PROMPTS = [
  'Help me plan a 5-day autumn trip to Kyoto',
  'Best romantic European coastal trip for $2,500',
  'Plan a relaxed family-friendly week in New Zealand',
  'Suggest a budget cultural getaway for solo travellers',
];

export function TravelChatPanel({
  tripId,
  tripTitle,
  onTripUpdated,
  className,
}: TravelChatPanelProps) {
  const toast = useToast();
  const scrollRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);
  const [input, setInput] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busyChangeId, setBusyChangeId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoadingHistory(true);
    setError(null);
    fetchConversation(tripId)
      .then((msgs) => {
        if (active) setMessages(msgs);
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to load conversation history.');
        }
      })
      .finally(() => {
        if (active) setLoadingHistory(false);
      });
    return () => {
      active = false;
    };
  }, [tripId]);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: 'smooth',
    });
  }, [messages, sending]);

  const sendText = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setError(null);
    setSending(true);
    setInput('');

    const optimisticUser: ConversationMessage = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, optimisticUser]);

    try {
      const result = await sendChatMessage(trimmed, tripId);
      setMessages(result.messages);
    } catch (err) {
      setMessages((prev) => prev.filter((m) => m.id !== optimisticUser.id));
      setInput(trimmed);
      setError(err instanceof Error ? err.message : 'Could not reach the AI assistant.');
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendText(input);
  };

  const handleDecision = async (
    messageId: string,
    changeId: string,
    decision: 'accepted' | 'rejected',
  ) => {
    if (!tripId) return;
    setBusyChangeId(changeId);
    try {
      const result = await decideProposedChange({ tripId, messageId, changeId, decision });
      setMessages(result.messages);
      onTripUpdated?.(result.trip);
      toast.success(
        decision === 'accepted'
          ? 'Update applied to your itinerary.'
          : 'Proposed update dismissed.',
      );
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update proposal.');
    } finally {
      setBusyChangeId(null);
    }
  };

  const starterPrompts = tripId ? TRIP_STARTER_PROMPTS : GENERAL_STARTER_PROMPTS;

  return (
    <div
      className={cn(
        'flex h-[72svh] min-h-[24rem] flex-col overflow-hidden rounded-[1.5rem] border border-border bg-surface shadow-card sm:h-[38rem]',
        className,
      )}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-canvas/60 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-forest text-gold dark:bg-gold dark:text-forest-dark">
            <Sparkles className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-ink">WayYouDream AI Assistant</p>
            <p className="text-[11px] text-ink-muted">
              {tripTitle ? `Context: ${tripTitle}` : 'Conversational global trip discovery'}
            </p>
          </div>
        </div>
        <Badge tone="accent" className="hidden sm:inline-flex">
          Review before saving
        </Badge>
      </div>

      {/* Messages area */}
      <div ref={scrollRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
        {loadingHistory ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-3/4 rounded-2xl" />
            <Skeleton className="ml-auto h-12 w-1/2 rounded-2xl" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-brand-soft text-forest dark:text-gold">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="font-serif text-2xl font-semibold text-ink">
              {tripId ? 'Refine your itinerary together' : 'Where are you dreaming of going?'}
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-ink-secondary">
              {tripId
                ? 'Ask for budget trims, vegetarian dining, adventure swaps, or extra days. Proposed edits always wait for your approval.'
                : 'Describe your dream pace, dates, budget, or travel style. I’ll ask smart follow-ups to help shape your trip.'}
            </p>

            <div className="mt-6 flex max-w-xl flex-wrap justify-center gap-2">
              {starterPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void sendText(prompt)}
                  className="cursor-pointer rounded-full border border-border bg-canvas px-3.5 py-2 text-xs font-medium text-ink-secondary transition-colors hover:border-accent hover:text-ink"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={msg.id}
                className={cn('flex gap-3', isUser ? 'justify-end' : 'justify-start')}
              >
                {!isUser && (
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-soft text-forest dark:text-gold">
                    <Sparkles className="h-3.5 w-3.5" />
                  </span>
                )}

                <div className={cn('max-w-[85%] space-y-2.5 sm:max-w-[78%]')}>
                  <div
                    className={cn(
                      'rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap',
                      isUser
                        ? 'bg-brand text-brand-contrast'
                        : 'border border-border bg-canvas text-ink',
                    )}
                  >
                    {msg.content}
                  </div>

                  {/* Structured Proposed Changes Cards */}
                  {msg.proposedChanges && msg.proposedChanges.length > 0 && (
                    <div className="space-y-2">
                      {msg.proposedChanges.map((change) => {
                        const isPending = change.status === 'pending';
                        const isBusy = busyChangeId === change.id;
                        return (
                          <div
                            key={change.id}
                            className="rounded-2xl border border-accent/45 bg-surface p-3.5 shadow-subtle"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-[10px] font-semibold uppercase tracking-wider text-accent-ink dark:text-gold">
                                Proposed · {formatSlugLabel(change.type.replace(/_/g, '-'))}
                              </span>
                              <Badge
                                tone={
                                  change.status === 'accepted'
                                    ? 'success'
                                    : change.status === 'rejected'
                                      ? 'neutral'
                                      : 'warning'
                                }
                                className="px-2 py-0.5 text-[10px] capitalize"
                              >
                                {change.status}
                              </Badge>
                            </div>
                            <p className="mt-1.5 text-sm font-medium text-ink">{change.summary}</p>
                            {isPending && tripId && (
                              <div className="mt-3 flex gap-2">
                                <Button
                                  variant="primary"
                                  size="sm"
                                  disabled={isBusy}
                                  onClick={() => void handleDecision(msg.id, change.id, 'accepted')}
                                >
                                  {isBusy ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <Check className="h-3.5 w-3.5" />
                                  )}
                                  Accept update
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  disabled={isBusy}
                                  onClick={() => void handleDecision(msg.id, change.id, 'rejected')}
                                >
                                  <X className="h-3.5 w-3.5" />
                                  Reject
                                </Button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {isUser && (
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent-ink dark:text-gold">
                    <User className="h-3.5 w-3.5" />
                  </span>
                )}
              </div>
            );
          })
        )}

        {sending && (
          <div className="flex items-center gap-2.5 text-xs text-ink-muted">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-soft text-forest dark:text-gold">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            </span>
            Thinking through your trip context…
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="border-t border-danger/25 bg-danger-soft px-5 py-2.5 text-xs text-danger"
        >
          {error}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-border bg-canvas/50 p-3 sm:p-4"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={sending}
          placeholder={
            tripId
              ? 'Ask to lower budget, swap dining, add adventure, or adjust pacing...'
              : 'Describe your dream destination, dates, budget, and travel style...'
          }
          className="h-11 flex-1 rounded-full border border-border bg-surface px-4 text-base text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none disabled:opacity-60 sm:text-sm"
        />
        <Button type="submit" variant="primary" size="md" disabled={sending || !input.trim()} className="rounded-full px-4">
          {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          <span className="hidden sm:inline">Send</span>
        </Button>
      </form>
    </div>
  );
}
