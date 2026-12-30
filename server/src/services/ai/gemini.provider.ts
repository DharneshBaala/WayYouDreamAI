import { GoogleGenAI } from '@google/genai';
import {
  aiChatDraftSchema,
  aiDayDraftSchema,
  aiItineraryDraftSchema,
  type AIChatDraft,
  type AIDayDraft,
  type AIItineraryDraft,
  type ConversationMessage,
  type ItineraryDay,
  type TripPlanInput,
} from '@wayyoudream/shared';
import { env } from '../../config/env.js';
import { ApiError } from '../../utils/ApiError.js';
import { logger } from '../../utils/logger.js';
import type { AIProvider } from './ai.provider.js';
import {
  geminiChatResponseSchema,
  geminiDayResponseSchema,
  geminiItineraryResponseSchema,
} from './gemini.schemas.js';
import {
  CHAT_SYSTEM_INSTRUCTION,
  ITINERARY_SYSTEM_INSTRUCTION,
  buildChatPrompt,
  buildGenerateItineraryPrompt,
  buildRegenerateDayPrompt,
} from './prompts.js';

const REQUEST_TIMEOUT_MS = 45_000;
const MAX_RETRIES = 2;

function isTransientError(err: unknown): boolean {
  const message = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
  return (
    message.includes('429') ||
    message.includes('503') ||
    message.includes('unavailable') ||
    message.includes('timeout') ||
    message.includes('rate limit')
  );
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<never>((_resolve, reject) => {
        timer = setTimeout(() => reject(new Error('AI request timeout')), timeoutMs);
      }),
    ]);
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export class GeminiProvider implements AIProvider {
  public readonly name = 'gemini';
  private client: GoogleGenAI | null = null;

  public isConfigured(): boolean {
    return Boolean(env.GEMINI_API_KEY);
  }

  private getClient(): GoogleGenAI {
    if (!env.GEMINI_API_KEY) {
      throw new ApiError(
        503,
        'AI_NOT_CONFIGURED',
        'Gemini AI API key is not configured on the server.',
      );
    }
    if (!this.client) {
      this.client = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
    }
    return this.client;
  }

  private async generateStructuredJson(
    prompt: string,
    responseJsonSchema: Record<string, unknown>,
    systemInstruction: string = ITINERARY_SYSTEM_INSTRUCTION,
  ): Promise<unknown> {
    const ai = this.getClient();
    let lastError: unknown;

    for (let attempt = 0; attempt <= MAX_RETRIES; attempt += 1) {
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model: env.GEMINI_MODEL,
            contents: prompt,
            config: {
              systemInstruction,
              responseMimeType: 'application/json',
              responseJsonSchema,
              temperature: 0.7,
            },
          }),
          REQUEST_TIMEOUT_MS,
        );

        const rawText = response.text?.trim();
        if (!rawText) {
          throw new Error('AI returned an empty response');
        }

        return JSON.parse(rawText);
      } catch (err) {
        lastError = err;
        logger.warn('Gemini generation attempt failed', {
          attempt: attempt + 1,
          model: env.GEMINI_MODEL,
          error: err instanceof Error ? err.message : String(err),
        });

        if (attempt < MAX_RETRIES && isTransientError(err)) {
          await new Promise((resolve) => setTimeout(resolve, 900 * (attempt + 1)));
          continue;
        }
        break;
      }
    }

    const msg = lastError instanceof Error ? lastError.message : 'AI provider error';
    if (msg.toLowerCase().includes('timeout')) {
      throw new ApiError(
        504,
        'AI_TIMEOUT',
        'Generating your itinerary took too long. Please try again.',
      );
    }
    throw new ApiError(
      502,
      'AI_PROVIDER_ERROR',
      'We could not generate your itinerary right now. Please try again shortly.',
      env.NODE_ENV === 'development' ? msg : undefined,
    );
  }

  public async generateItinerary(
    input: TripPlanInput,
    extraInstructions?: string,
  ): Promise<AIItineraryDraft> {
    const prompt = buildGenerateItineraryPrompt(input, extraInstructions);
    const json = await this.generateStructuredJson(prompt, geminiItineraryResponseSchema);

    const parsed = aiItineraryDraftSchema.safeParse(json);
    if (!parsed.success) {
      logger.error('Gemini itinerary failed Zod validation', {
        issues: parsed.error.issues.slice(0, 5),
      });
      throw new ApiError(
        502,
        'AI_INVALID_OUTPUT',
        'The AI response did not match our structured itinerary format. Please try again.',
      );
    }

    return parsed.data;
  }

  public async regenerateDay(
    input: TripPlanInput,
    dayNumber: number,
    existingDays: ItineraryDay[],
    instructions?: string,
  ): Promise<AIDayDraft> {
    const prompt = buildRegenerateDayPrompt(input, dayNumber, existingDays, instructions);
    const json = await this.generateStructuredJson(prompt, geminiDayResponseSchema);

    const parsed = aiDayDraftSchema.safeParse(json);
    if (!parsed.success) {
      logger.error('Gemini day regeneration failed Zod validation', {
        issues: parsed.error.issues.slice(0, 5),
      });
      throw new ApiError(
        502,
        'AI_INVALID_OUTPUT',
        'The regenerated day did not match our expected structure. Please try again.',
      );
    }

    return parsed.data;
  }

  public async chatWithAssistant(params: {
    userMessage: string;
    history: ConversationMessage[];
    tripContext?: {
      trip: TripPlanInput;
      itinerary: ItineraryDay[];
      overview?: string;
    };
  }): Promise<AIChatDraft> {
    const prompt = buildChatPrompt(params);
    const json = await this.generateStructuredJson(
      prompt,
      geminiChatResponseSchema,
      CHAT_SYSTEM_INSTRUCTION,
    );

    const parsed = aiChatDraftSchema.safeParse(json);
    if (!parsed.success) {
      logger.error('Gemini chat response failed Zod validation', {
        issues: parsed.error.issues.slice(0, 5),
      });
      throw new ApiError(
        502,
        'AI_INVALID_OUTPUT',
        'The assistant response could not be validated. Please rephrase and try again.',
      );
    }

    return parsed.data;
  }
}
