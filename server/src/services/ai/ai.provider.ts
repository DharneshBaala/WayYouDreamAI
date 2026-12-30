import type {
  AIChatDraft,
  AIDayDraft,
  AIItineraryDraft,
  ConversationMessage,
  ItineraryDay,
  TripPlanInput,
} from '@wayyoudream/shared';

/**
 * Provider-agnostic AI service contract.
 * Implementations return raw validated AI drafts; application services
 * normalize IDs, dates, provenance tags, and deterministic cost metadata.
 */
export interface AIProvider {
  readonly name: string;
  isConfigured(): boolean;
  generateItinerary(input: TripPlanInput, extraInstructions?: string): Promise<AIItineraryDraft>;
  regenerateDay(
    input: TripPlanInput,
    dayNumber: number,
    existingDays: ItineraryDay[],
    instructions?: string,
  ): Promise<AIDayDraft>;
  chatWithAssistant(params: {
    userMessage: string;
    history: ConversationMessage[];
    tripContext?: {
      trip: TripPlanInput;
      itinerary: ItineraryDay[];
      overview?: string;
    };
  }): Promise<AIChatDraft>;
}
