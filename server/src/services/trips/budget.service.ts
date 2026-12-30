import {
  BUDGET_CATEGORIES,
  type BudgetBreakdown,
  type BudgetCategory,
  type ItineraryDay,
} from '@wayyoudream/shared';

function mapActivityToBudgetCategory(category: string, slot: string, title: string): BudgetCategory {
  const combined = `${category} ${title}`.toLowerCase();

  if (
    combined.includes('hotel') ||
    combined.includes('stay') ||
    combined.includes('resort') ||
    combined.includes('hostel') ||
    combined.includes('accommodation') ||
    combined.includes('check-in')
  ) {
    return 'accommodation';
  }

  if (
    combined.includes('dining') ||
    combined.includes('food') ||
    combined.includes('restaurant') ||
    combined.includes('cafe') ||
    combined.includes('coffee') ||
    combined.includes('breakfast') ||
    combined.includes('lunch') ||
    combined.includes('dinner') ||
    combined.includes('ramen') ||
    combined.includes('market') ||
    combined.includes('tea') ||
    slot === 'night' && combined.includes('bar')
  ) {
    return 'food';
  }

  if (
    combined.includes('transit') ||
    combined.includes('transport') ||
    combined.includes('train') ||
    combined.includes('flight') ||
    combined.includes('taxi') ||
    combined.includes('ferry') ||
    combined.includes('bus') ||
    combined.includes('transfer') ||
    combined.includes('car') ||
    combined.includes('airport')
  ) {
    return 'transportation';
  }

  if (
    combined.includes('shop') ||
    combined.includes('souvenir') ||
    combined.includes('boutique') ||
    combined.includes('mall')
  ) {
    return 'shopping';
  }

  if (
    combined.includes('attraction') ||
    combined.includes('museum') ||
    combined.includes('temple') ||
    combined.includes('shrine') ||
    combined.includes('palace') ||
    combined.includes('gallery') ||
    combined.includes('castle') ||
    combined.includes('landmark') ||
    combined.includes('monument') ||
    combined.includes('culture')
  ) {
    return 'attractions';
  }

  if (
    combined.includes('adventure') ||
    combined.includes('hike') ||
    combined.includes('tour') ||
    combined.includes('kayak') ||
    combined.includes('cruise') ||
    combined.includes('spa') ||
    combined.includes('park') ||
    combined.includes('nature') ||
    combined.includes('leisure') ||
    combined.includes('beach')
  ) {
    return 'activities';
  }

  return 'miscellaneous';
}

export interface CalculateBudgetParams {
  currency: string;
  totalBudget: number;
  durationDays: number;
  adults: number;
  children: number;
  itinerary: ItineraryDay[];
  categoryOverrides?: Partial<Record<BudgetCategory, number>>;
}

/**
 * Pure deterministic trip budget calculator.
 * All totals, averages, remaining balance, and warnings are computed strictly
 * by application code using validated finite numeric values.
 */
export function calculateTripBudget(params: CalculateBudgetParams): BudgetBreakdown {
  const totals: Record<BudgetCategory, number> = {
    accommodation: 0,
    food: 0,
    transportation: 0,
    attractions: 0,
    activities: 0,
    shopping: 0,
    miscellaneous: 0,
  };

  for (const day of params.itinerary ?? []) {
    for (const act of day.activities ?? []) {
      const amount = act.estimatedCost?.amount;
      if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) continue;
      const bucket = mapActivityToBudgetCategory(act.category, act.slot, act.title);
      totals[bucket] += amount;
    }
  }

  // Apply explicit user overrides cleanly per category
  if (params.categoryOverrides) {
    for (const category of BUDGET_CATEGORIES) {
      const overrideVal = params.categoryOverrides[category];
      if (typeof overrideVal === 'number' && Number.isFinite(overrideVal) && overrideVal >= 0) {
        totals[category] = Math.round(overrideVal * 100) / 100;
      }
    }
  }

  const categories = BUDGET_CATEGORIES.map((category) => ({
    category,
    amount: Math.round(totals[category] * 100) / 100,
  }));

  const estimatedTotal =
    Math.round(categories.reduce((sum, item) => sum + item.amount, 0) * 100) / 100;

  const safeBudget = Number.isFinite(params.totalBudget) && params.totalBudget >= 0
    ? params.totalBudget
    : 0;
  const safeDays = Math.max(1, params.durationDays);
  const safeTravellers = Math.max(1, params.adults + params.children);

  const perPerson = Math.round((estimatedTotal / safeTravellers) * 100) / 100;
  const dailyAverage = Math.round((estimatedTotal / safeDays) * 100) / 100;
  const remaining = Math.round((safeBudget - estimatedTotal) * 100) / 100;

  return {
    currency: params.currency.toUpperCase(),
    totalBudget: safeBudget,
    estimatedTotal,
    perPerson,
    dailyAverage,
    remaining,
    isOverBudget: estimatedTotal > safeBudget,
    isEstimate: true,
    categories,
  };
}
