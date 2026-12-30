import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Compass, MapPin, Users, Wallet } from 'lucide-react';
import { Badge, Button, Card, Container } from '@/components/common';

interface PlannedRoutePlaceholderProps {
  title: string;
  phaseLabel: string;
  description: string;
}

export function PlannedRoutePlaceholder({
  title,
  phaseLabel,
  description,
}: PlannedRoutePlaceholderProps) {
  const [searchParams] = useSearchParams();
  const destination = searchParams.get('destination');
  const startDate = searchParams.get('startDate');
  const endDate = searchParams.get('endDate');
  const adults = searchParams.get('adults');
  const budget = searchParams.get('budget');
  const currency = searchParams.get('currency');
  const hasTripContext = Boolean(destination || startDate || budget);

  return (
    <Container className="pb-20 pt-32">
      <div className="mx-auto max-w-2xl">
        <Badge tone="accent" className="mb-4">
          {phaseLabel}
        </Badge>
        <h1 className="text-4xl font-semibold text-ink">{title}</h1>
        <p className="mt-3 text-base leading-relaxed text-ink-secondary">{description}</p>

        {hasTripContext && (
          <Card elevated className="mt-8">
            <h2 className="text-lg font-semibold text-ink">Captured Quick-Plan Details</h2>
            <p className="mt-1 text-xs text-ink-muted">
              Your inputs from the landing page are wired cleanly and ready for the Phase 4 trip
              wizard.
            </p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {destination && (
                <div className="flex items-center gap-2.5 rounded-xl bg-canvas p-3 text-sm">
                  <MapPin className="h-4 w-4 text-accent-ink dark:text-gold" />
                  <span className="font-medium text-ink">{destination}</span>
                </div>
              )}
              {(startDate || endDate) && (
                <div className="flex items-center gap-2.5 rounded-xl bg-canvas p-3 text-sm">
                  <Calendar className="h-4 w-4 text-accent-ink dark:text-gold" />
                  <span className="text-ink-secondary">
                    {startDate || '—'} to {endDate || '—'}
                  </span>
                </div>
              )}
              {adults && (
                <div className="flex items-center gap-2.5 rounded-xl bg-canvas p-3 text-sm">
                  <Users className="h-4 w-4 text-accent-ink dark:text-gold" />
                  <span className="text-ink-secondary">{adults} traveller(s)</span>
                </div>
              )}
              {budget && (
                <div className="flex items-center gap-2.5 rounded-xl bg-canvas p-3 text-sm">
                  <Wallet className="h-4 w-4 text-accent-ink dark:text-gold" />
                  <span className="text-ink-secondary">
                    {currency || 'USD'} {Number(budget).toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </Card>
        )}

        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/">
            <Button variant="primary">
              <ArrowLeft className="h-4 w-4" />
              Back to landing page
            </Button>
          </Link>
          <Link to="/status">
            <Button variant="secondary">
              <Compass className="h-4 w-4" />
              View system health
            </Button>
          </Link>
        </div>
      </div>
    </Container>
  );
}
