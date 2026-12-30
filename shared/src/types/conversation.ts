export type MessageRole = 'user' | 'assistant' | 'system';

export interface ProposedChange {
  id: string;
  summary: string;
  type: 'add_activity' | 'remove_activity' | 'update_activity' | 'reorder_day' | 'update_preferences' | 'add_day' | 'regenerate_day';
  status: 'pending' | 'accepted' | 'rejected';
  payload: Record<string, unknown>;
}

export interface ConversationMessage {
  id: string;
  role: MessageRole;
  content: string;
  proposedChanges?: ProposedChange[];
  createdAt: string;
}
