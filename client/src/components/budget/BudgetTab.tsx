import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  Loader2,
  RotateCcw,
  Save,
} from 'lucide-react';
import {
  BUDGET_CATEGORIES,
  SUPPORTED_CURRENCIES,
  type BudgetCategory,
  type TripDetailDTO,
} from '@wayyoudream/shared';
import { Badge, Button, Card } from '@/components/common';
import { useToast } from '@/hooks/useToast';
import { saveTripBudget } from '@/services/trips';
import { formatCurrency } from '@/utils/currency';
import { formatSlugLabel } from '@/utils/labels';

interface BudgetTabProps {
  trip: TripDetailDTO;
  onTripUpdated: (trip: TripDetailDTO) => void;
}

const CHART_COLORS: Record<BudgetCategory, string> = {
  accommodation: '#183B36',
  food: '#D5B88A',
  transportation: '#2F6F64',
  attractions: '#B57B50',
  activities: '#4D8B7B',
  shopping: '#8C7A6B',
  miscellaneous: '#858B87',
};

function inferClientBreakdown(trip: TripDetailDTO) {
  if (trip.budgetBreakdown) return trip.budgetBreakdown;

  const totals: Record<BudgetCategory, number> = {
    accommodation: 0,
    food: 0,
    transportation: 0,
    attractions: 0,
    activities: 0,
    shopping: 0,
    miscellaneous: 0,
  };

  trip.itinerary.forEach((day) => {
    day.activities.forEach((act) => {
      const amount = act.estimatedCost?.amount ?? 0;
      const key = `${act.category} ${act.title}`.toLowerCase();
      if (key.includes('stay') || key.includes('hotel')) totals.accommodation += amount;
      else if (key.includes('dining') || key.includes('food') || key.includes('lunch') || key.includes('dinner')) totals.food += amount;
      else if (key.includes('transit') || key.includes('train') || key.includes('taxi') || key.includes('ferry')) totals.transportation += amount;
      else if (key.includes('shop')) totals.shopping += amount;
      else if (key.includes('attraction') || key.includes('museum') || key.includes('temple') || key.includes('culture')) totals.attractions += amount;
      else if (key.includes('adventure') || key.includes('nature') || key.includes('tour') || key.includes('leisure')) totals.activities += amount;
      else totals.miscellaneous += amount;
    });
  });

  const categories = BUDGET_CATEGORIES.map((category) => ({
    category,
    amount: Math.round(totals[category] * 100) / 100,
  }));
  const estimatedTotal = Math.round(categories.reduce((s, c) => s + c.amount, 0) * 100) / 100;
  const travellers = Math.max(1, trip.travellers.adults + trip.travellers.children);
  const days = Math.max(1, trip.durationDays);

  return {
    currency: trip.currency,
    totalBudget: trip.totalBudget,
    estimatedTotal,
    perPerson: Math.round((estimatedTotal / travellers) * 100) / 100,
    dailyAverage: Math.round((estimatedTotal / days) * 100) / 100,
    remaining: Math.round((trip.totalBudget - estimatedTotal) * 100) / 100,
    isOverBudget: estimatedTotal > trip.totalBudget,
    isEstimate: true,
    categories,
  };
}

export function BudgetTab({ trip, onTripUpdated }: BudgetTabProps) {
  const toast = useToast();
  const baseBreakdown = useMemo(() => inferClientBreakdown(trip), [trip]);

  const [currency, setCurrency] = useState(trip.currency);
  const [targetBudget, setTargetBudget] = useState(trip.totalBudget);
  const [amounts, setAmounts] = useState<Record<BudgetCategory, number>>(() => {
    const map = {} as Record<BudgetCategory, number>;
    BUDGET_CATEGORIES.forEach((c) => {
      map[c] = baseBreakdown.categories.find((x) => x.category === c)?.amount ?? 0;
    });
    return map;
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setCurrency(trip.currency);
    setTargetBudget(trip.totalBudget);
    const next = {} as Record<BudgetCategory, number>;
    BUDGET_CATEGORIES.forEach((c) => {
      next[c] = baseBreakdown.categories.find((x) => x.category === c)?.amount ?? 0;
    });
    setAmounts(next);
  }, [trip, baseBreakdown]);

  // Deterministic live recalculation strictly in application code
  const estimatedTotal = useMemo(
    () => Math.round(Object.values(amounts).reduce((sum, v) => sum + (Number.isFinite(v) ? v : 0), 0) * 100) / 100,
    [amounts],
  );
  const totalTravellers = Math.max(1, trip.travellers.adults + trip.travellers.children);
  const days = Math.max(1, trip.durationDays);
  const perPerson = Math.round((estimatedTotal / totalTravellers) * 100) / 100;
  const dailyAverage = Math.round((estimatedTotal / days) * 100) / 100;
  const remaining = Math.round((targetBudget - estimatedTotal) * 100) / 100;
  const isOverBudget = estimatedTotal > targetBudget;

  const chartData = useMemo(
    () =>
      BUDGET_CATEGORIES.map((category) => ({
        category,
        label: formatSlugLabel(category),
        amount: amounts[category] || 0,
        color: CHART_COLORS[category],
      })),
    [amounts],
  );

  const nonZeroChartData = chartData.filter((item) => item.amount > 0);

  const handleSave = async () => {
    setSaving(true);
    try {
      const updated = await saveTripBudget(trip.id, {
        currency,
        totalBudget: targetBudget,
        categoryOverrides: amounts,
      });
      onTripUpdated(updated);
      toast.success('Budget recalculated and saved.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save budget.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetToItinerary = async () => {
    setSaving(true);
    try {
      const updated = await saveTripBudget(trip.id, {
        currency,
        totalBudget: targetBudget,
      });
      onTripUpdated(updated);
      toast.info('Recalculated strictly from itinerary activities.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to recalculate budget.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Honesty Badge */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-canvas/80 px-4 py-3 text-xs text-ink-secondary">
        <span className="flex items-center gap-2">
          <Info className="h-4 w-4 shrink-0 text-accent-ink dark:text-gold" />
          All totals, averages, and warnings are calculated deterministically by application code.
          Figures are estimates—not live exchange rates or confirmed booking prices.
        </span>
        <Badge tone="accent">ISO Currency: {currency}</Badge>
      </div>

      {/* Over Budget Warning */}
      {isOverBudget ? (
        <div
          role="alert"
          className="flex items-center gap-3 rounded-2xl border border-danger/35 bg-danger-soft px-4 py-3.5 text-sm text-danger"
        >
          <AlertTriangle className="h-5 w-5 shrink-0" />
          <span>
            Estimated spending exceeds your target budget by{' '}
            <strong>{formatCurrency(Math.abs(remaining), currency)}</strong>. Adjust categories
            below or ask the AI Assistant to make this trip cheaper.
          </span>
        </div>
      ) : (
        <div className="flex items-center gap-3 rounded-2xl border border-success/30 bg-success-soft px-4 py-3 text-sm text-success">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>
            You are within budget with{' '}
            <strong>{formatCurrency(remaining, currency)}</strong> remaining.
          </span>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <Card className="p-5">
          <span className="text-xs text-ink-muted">Target Budget</span>
          <p className="mt-1.5 font-serif text-2xl font-semibold text-ink sm:text-3xl">
            {formatCurrency(targetBudget, currency)}
          </p>
        </Card>
        <Card className="p-5">
          <span className="text-xs text-ink-muted">Estimated Total</span>
          <p className="mt-1.5 font-serif text-2xl font-semibold text-ink sm:text-3xl">
            {formatCurrency(estimatedTotal, currency)}
          </p>
        </Card>
        <Card className="p-5">
          <span className="text-xs text-ink-muted">Per Traveller ({totalTravellers})</span>
          <p className="mt-1.5 font-serif text-2xl font-semibold text-ink sm:text-3xl">
            {formatCurrency(perPerson, currency)}
          </p>
        </Card>
        <Card className="p-5">
          <span className="text-xs text-ink-muted">Daily Average ({days}d)</span>
          <p className="mt-1.5 font-serif text-2xl font-semibold text-ink sm:text-3xl">
            {formatCurrency(dailyAverage, currency)}
          </p>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card elevated>
          <h3 className="text-xl font-semibold text-ink">Category Share</h3>
          <p className="mt-0.5 text-xs text-ink-muted">Estimated allocation across 7 categories</p>
          <div className="mt-4 h-72 w-full">
            {nonZeroChartData.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-ink-muted">
                Enter estimated expenses below to visualize spending share.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={nonZeroChartData}
                    dataKey="amount"
                    nameKey="label"
                    innerRadius={62}
                    outerRadius={100}
                    paddingAngle={3}
                  >
                    {nonZeroChartData.map((entry) => (
                      <Cell key={entry.category} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value ?? 0), currency)}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
          <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-xs">
            {nonZeroChartData.map((item) => (
              <span key={item.category} className="inline-flex items-center gap-1.5 text-ink-secondary">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: item.color }}
                />
                {item.label}
              </span>
            ))}
          </div>
        </Card>

        <Card elevated>
          <h3 className="text-xl font-semibold text-ink">Spending by Category</h3>
          <p className="mt-0.5 text-xs text-ink-muted">Values displayed in {currency}</p>
          <div className="mt-4 h-64 w-full sm:h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 8, left: -8, bottom: 42 }}>
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: '#858B87' }}
                  angle={-25}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis tick={{ fontSize: 11, fill: '#858B87' }} width={56} />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value ?? 0), currency)}
                />
                <Bar dataKey="amount" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry) => (
                    <Cell key={entry.category} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Editable Breakdown */}
      <Card elevated className="p-6">
        <div className="flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-end">
          <div>
            <h3 className="text-2xl font-semibold text-ink">Adjust Budget Estimates</h3>
            <p className="mt-0.5 text-xs text-ink-secondary">
              Add your real hotel quote, flight estimate, or shopping plan to keep your budget
              accurate.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="ghost"
              size="sm"
              disabled={saving}
              onClick={() => void handleResetToItinerary()}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Recalc from Itinerary
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={saving}
              onClick={() => void handleSave()}
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
              Save Budget
            </Button>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Currency (ISO)
            </span>
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none"
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="block sm:col-span-1 lg:col-span-2">
            <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Total Trip Target Budget ({currency})
            </span>
            <input
              type="number"
              min={1}
              step={50}
              value={targetBudget}
              onChange={(e) => setTargetBudget(Math.max(0, Number(e.target.value) || 0))}
              className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm font-semibold text-ink focus:border-accent focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {BUDGET_CATEGORIES.map((category) => (
            <label
              key={category}
              className="flex flex-col gap-1.5 rounded-2xl border border-border bg-canvas/70 p-4"
            >
              <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: CHART_COLORS[category] }}
                />
                {formatSlugLabel(category)}
              </span>
              <input
                type="number"
                min={0}
                step={10}
                value={amounts[category]}
                onChange={(e) =>
                  setAmounts((prev) => ({
                    ...prev,
                    [category]: Math.max(0, Number(e.target.value) || 0),
                  }))
                }
                className="h-10 rounded-xl border border-border bg-surface px-3 text-sm font-medium text-ink focus:border-accent focus:outline-none"
              />
            </label>
          ))}
        </div>
      </Card>
    </div>
  );
}
