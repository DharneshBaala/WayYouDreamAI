import type { ConversationMessage, ItineraryDay, TripDetailDTO } from '@wayyoudream/shared';
import { apiRequest } from '@/services/api';

export async function generateTripItinerary(
  tripId: string,
  instructions?: string,
): Promise<{ trip: TripDetailDTO; message?: string }> {
  const res = await apiRequest<{ trip: TripDetailDTO }>('/ai/generate-itinerary', {
    method: 'POST',
    body: JSON.stringify({ tripId, ...(instructions ? { instructions } : {}) }),
  });
  return { trip: res.data.trip, message: res.message };
}

export async function regenerateTripDay(
  tripId: string,
  dayNumber: number,
  instructions?: string,
): Promise<{ trip: TripDetailDTO; message?: string }> {
  const res = await apiRequest<{ trip: TripDetailDTO }>('/ai/regenerate-day', {
    method: 'POST',
    body: JSON.stringify({ tripId, dayNumber, ...(instructions ? { instructions } : {}) }),
  });
  return { trip: res.data.trip, message: res.message };
}

export async function saveTripItinerary(
  tripId: string,
  itinerary: ItineraryDay[],
): Promise<TripDetailDTO> {
  const res = await apiRequest<{ trip: TripDetailDTO }>(`/trips/${tripId}/itinerary`, {
    method: 'PATCH',
    body: JSON.stringify({ itinerary }),
  });
  return res.data.trip;
}

export async function fetchConversation(tripId?: string): Promise<ConversationMessage[]> {
  const qs = tripId ? `?tripId=${encodeURIComponent(tripId)}` : '';
  const res = await apiRequest<{ messages: ConversationMessage[] }>(`/ai/conversations${qs}`);
  return res.data.messages;
}

export async function sendChatMessage(
  message: string,
  tripId?: string,
): Promise<{
  userMessage: ConversationMessage;
  assistantMessage: ConversationMessage;
  messages: ConversationMessage[];
}> {
  const res = await apiRequest<{
    userMessage: ConversationMessage;
    assistantMessage: ConversationMessage;
    messages: ConversationMessage[];
  }>('/ai/chat', {
    method: 'POST',
    body: JSON.stringify({ message, ...(tripId ? { tripId } : {}) }),
  });
  return res.data;
}

export async function decideProposedChange(params: {
  tripId: string;
  messageId: string;
  changeId: string;
  decision: 'accepted' | 'rejected';
}): Promise<{ trip: TripDetailDTO; messages: ConversationMessage[]; message?: string }> {
  const res = await apiRequest<{
    trip: TripDetailDTO;
    messages: ConversationMessage[];
  }>('/ai/apply-change', {
    method: 'POST',
    body: JSON.stringify(params),
  });
  return { ...res.data, message: res.message };
}
