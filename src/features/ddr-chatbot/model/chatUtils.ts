import type { ChatMessage } from './types';

let messageCounter = 0;

export function createChatMessage(
  role: 'user' | 'assistant' | 'system',
  content: string,
  prefix: string = role,
): ChatMessage {
  messageCounter += 1;
  const now = new Date();
  const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return {
    id: `${prefix}-${Date.now()}-${messageCounter}`,
    role,
    content,
    timestamp: time,
  };
}
