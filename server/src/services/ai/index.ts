import { env } from '../../config/env.js';
import type { AIProvider } from './ai.provider.js';
import { GeminiProvider } from './gemini.provider.js';

let cachedProvider: AIProvider | null = null;

export function getAIProvider(): AIProvider {
  if (!cachedProvider) {
    switch (env.AI_PROVIDER) {
      case 'gemini':
      default:
        cachedProvider = new GeminiProvider();
        break;
    }
  }
  return cachedProvider;
}

export type { AIProvider } from './ai.provider.js';
export { normalizeAIDay, normalizeAIItinerary } from './normalizer.js';
export { applyChangeToTrip } from './changeApplier.js';
export {
  CHAT_SYSTEM_INSTRUCTION,
  ITINERARY_SYSTEM_INSTRUCTION,
  buildChatPrompt,
  buildGenerateItineraryPrompt,
  buildRegenerateDayPrompt,
} from './prompts.js';
