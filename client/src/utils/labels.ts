export function formatSlugLabel(slug: string): string {
  const custom: Record<string, string> = {
    'religious-cultural': 'Religious & Cultural',
    'family-friendly': 'Family-Friendly',
    'food-exploration': 'Food Exploration',
    'historical-places': 'Historical Places',
    'local-food': 'Local Food',
    'theme-parks': 'Theme Parks',
    'luxury-stay': 'Luxury Stays',
    'budget-stay': 'Budget Stays',
    'no-preference': 'No Preference',
    'non-vegetarian': 'Non-Vegetarian',
    'gluten-free': 'Gluten-Free',
    'dairy-free': 'Dairy-Free',
    'public-transit': 'Public Transit',
    'taxi-rideshare': 'Taxi / Rideshare',
    'rental-car': 'Rental Car',
  };
  if (custom[slug]) return custom[slug];
  return slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

export function getTripDurationDays(startDate: string, endDate: string): number {
  if (!startDate || !endDate) return 0;
  const start = new Date(`${startDate}T00:00:00Z`).getTime();
  const end = new Date(`${endDate}T00:00:00Z`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0;
  return Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1;
}
