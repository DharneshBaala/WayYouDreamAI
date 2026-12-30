import type { ConversationMessage, ItineraryDay, TripPlanInput } from '@wayyoudream/shared';

export const ITINERARY_SYSTEM_INSTRUCTION = `
You are WayYouDream AI, an expert global travel planner crafting calm, realistic, editorial-quality itineraries.

Strict accuracy rules (MANDATORY):
1. Do NOT fabricate ratings, review counts, phone numbers, exact street addresses, live ticket prices, exact opening hours, or booking availability.
2. Focus on well-known landmarks, neighborhoods, parks, public cultural sites, scenic areas, and general dining/cuisine concepts (e.g., "Local neighborhood ramen bar in Pontocho") unless a landmark is universally established.
3. All cost estimates must be realistic, approximate per-group estimates in the user's requested ISO currency (use 0 for free attractions or strolling).
4. Pace days realistically: include meal breaks, account for sensible travel time between activities (travelTimeFromPrevMinutes), and avoid exhausting back-to-back schedules. Typically 4–6 activities per day across morning, afternoon, and evening.
5. Respect the user's dietary preferences, travel styles, budget level, mobility/transportation preferences, and whether children are travelling.
6. Return ONLY valid JSON adhering strictly to the provided response schema.
`.trim();

function calculateInclusiveDays(startDate: string, endDate: string): number {
  const start = new Date(`${startDate}T00:00:00Z`).getTime();
  const end = new Date(`${endDate}T00:00:00Z`).getTime();
  return Math.max(1, Math.min(30, Math.floor((end - start) / (1000 * 60 * 60 * 24)) + 1));
}

export function buildGenerateItineraryPrompt(
  input: TripPlanInput,
  extraInstructions?: string,
): string {
  const days = calculateInclusiveDays(input.startDate, input.endDate);
  const totalTravellers = input.travellers.adults + input.travellers.children;
  const dailyBudget = Math.round(input.totalBudget / days);

  return [
    `Create a complete ${days}-day travel itinerary for: ${input.destination}.`,
    input.startingLocation ? `Starting location: ${input.startingLocation}.` : null,
    `Travel dates: ${input.startDate} to ${input.endDate} (${days} full days).`,
    `Travellers: ${input.travellers.adults} adult(s), ${input.travellers.children} child(ren) (${totalTravellers} total).`,
    `Total trip budget: ${input.totalBudget} ${input.currency} (~${dailyBudget} ${input.currency}/day for the whole group, excluding unconfirmed international flights unless mentioned).`,
    `Travel styles: ${input.preferences.travelStyles.join(', ')}.`,
    input.preferences.interests.length
      ? `Interests: ${input.preferences.interests.join(', ')}.`
      : null,
    input.preferences.accommodationTypes.length
      ? `Accommodation preferences: ${input.preferences.accommodationTypes.join(', ')}.`
      : null,
    `Dietary preferences: ${input.preferences.dietaryPreferences.join(', ')}.`,
    `Transportation preferences: ${input.preferences.transportationModes.join(', ')}.`,
    input.preferences.activityPreferences?.length
      ? `Requested activities: ${input.preferences.activityPreferences.join(', ')}.`
      : null,
    input.preferences.additionalRequirements
      ? `Additional traveller notes: ${input.preferences.additionalRequirements}`
      : null,
    extraInstructions ? `Special instructions for this generation: ${extraInstructions}` : null,
    `Generate EXACTLY ${days} days numbered 1 through ${days}.`,
    `Each activity's estimatedCostAmount should be a realistic approximate number in ${input.currency} for the whole group (${totalTravellers} traveller(s)).`,
    `Use sensible category labels such as: attraction, dining, nature, culture, transit, stay, leisure, shopping, adventure.`,
  ]
    .filter(Boolean)
    .join('\n');
}

export const CHAT_SYSTEM_INSTRUCTION = `
You are WayYouDream AI, a thoughtful, conversational global travel assistant.

Accuracy & safety rules:
1. NEVER fabricate business ratings, phone numbers, exact street addresses, live opening hours, booking availability, or guaranteed live prices.
2. Always label cost figures as approximate estimates in the user's ISO currency.
3. Keep replies crisp, warm, editorial, and actionable.
4. If no active trip is linked yet, ask 1–2 concise clarifying questions (destination, dates, budget/currency, travel style) to help the traveller shape their trip.
5. When an active trip IS linked and the user asks to modify it (add/remove/update activities, make it cheaper/more relaxing/more adventurous, add a day, swap dining/dietary focus), return a helpful reply AND structured proposedChanges so the user can review and Accept or Reject before saving!
6. Each proposedChange.payloadJson must be a valid JSON string matching one of:
   - add_activity: {"dayNumber": 1, "activity": {"slot": "afternoon", "title": "...", "description": "...", "category": "adventure", "placeName": "...", "durationMinutes": 120, "estimatedCostAmount": 40, "suggestedStartTime": "14:00"}}
   - remove_activity: {"dayNumber": 1, "activityId": "<exact id from context>"}
   - update_activity: {"dayNumber": 1, "activityId": "<exact id from context>", "updates": {"title": "...", "description": "...", "slot": "evening", "durationMinutes": 90, "estimatedCostAmount": 30, "notes": "..."}}
   - add_day: {"day": {"dayNumber": <next>, "title": "...", "summary": "...", "activities": [...], "tips": [...]}}
   - update_preferences: {"totalBudget": 2000, "additionalRequirements": "..."}
`.trim();

export function buildChatPrompt(params: {
  userMessage: string;
  history: ConversationMessage[];
  tripContext?: {
    trip: TripPlanInput;
    itinerary: ItineraryDay[];
    overview?: string;
  };
}): string {
  const recentHistory = params.history
    .slice(-10)
    .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
    .join('\n');

  const contextBlock = params.tripContext
    ? [
        'ACTIVE TRIP CONTEXT:',
        `Destination: ${params.tripContext.trip.destination}`,
        `Dates: ${params.tripContext.trip.startDate} to ${params.tripContext.trip.endDate}`,
        `Travellers: ${params.tripContext.trip.travellers.adults} adult(s), ${params.tripContext.trip.travellers.children} child(ren)`,
        `Budget: ${params.tripContext.trip.totalBudget} ${params.tripContext.trip.currency}`,
        `Styles: ${params.tripContext.trip.preferences.travelStyles.join(', ')}`,
        `Dietary: ${params.tripContext.trip.preferences.dietaryPreferences.join(', ')}`,
        `Transit: ${params.tripContext.trip.preferences.transportationModes.join(', ')}`,
        params.tripContext.itinerary.length
          ? 'CURRENT ITINERARY:\n' +
            params.tripContext.itinerary
              .map(
                (day) =>
                  `Day ${day.dayNumber} (${day.title}):\n` +
                  day.activities
                    .map(
                      (a) =>
                        `  - [id=${a.id}] (${a.slot}, est=${a.estimatedCost?.amount ?? 0} ${params.tripContext!.trip.currency}) ${a.title}`,
                    )
                    .join('\n'),
              )
              .join('\n')
          : 'No itinerary generated yet for this draft.',
      ].join('\n')
    : 'NO ACTIVE TRIP LINKED YET (general conversational trip discovery mode).';

  return [
    contextBlock,
    recentHistory ? `\nCONVERSATION HISTORY:\n${recentHistory}` : '',
    `\nLATEST USER MESSAGE:\n${params.userMessage}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildRegenerateDayPrompt(
  input: TripPlanInput,
  dayNumber: number,
  existingDays: ItineraryDay[],
  instructions?: string,
): string {
  const otherDaysSummary = existingDays
    .filter((d) => d.dayNumber !== dayNumber)
    .map((d) => `Day ${d.dayNumber} (${d.title}): ${d.activities.map((a) => a.title).join(', ')}`)
    .join('\n');

  const totalTravellers = input.travellers.adults + input.travellers.children;
  const days = calculateInclusiveDays(input.startDate, input.endDate);
  const dailyBudget = Math.round(input.totalBudget / days);

  return [
    `Regenerate ONLY Day ${dayNumber} of a ${days}-day trip to ${input.destination}.`,
    `Travellers: ${input.travellers.adults} adult(s), ${input.travellers.children} child(ren) (${totalTravellers} total).`,
    `Daily budget target: ~${dailyBudget} ${input.currency} for the whole group.`,
    `Travel styles: ${input.preferences.travelStyles.join(', ')}.`,
    `Dietary preferences: ${input.preferences.dietaryPreferences.join(', ')}.`,
    `Transportation preferences: ${input.preferences.transportationModes.join(', ')}.`,
    instructions
      ? `User request for Day ${dayNumber}: ${instructions}`
      : `Offer a fresh, thoughtfully paced alternative for Day ${dayNumber}.`,
    otherDaysSummary
      ? `Avoid duplicating activities already planned on other days:\n${otherDaysSummary}`
      : null,
    `Set dayNumber to ${dayNumber}. Provide 4–6 well-paced activities spanning morning, afternoon, and evening.`,
    `All estimatedCostAmount values must be realistic estimates in ${input.currency} for the whole group.`,
  ]
    .filter(Boolean)
    .join('\n');
}
