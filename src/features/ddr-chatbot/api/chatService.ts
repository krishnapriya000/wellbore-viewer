import type { DdrContext } from '../model/types';
import { generateMockDdrResponse } from './mockChatResponse';

export interface ChatService {
  sendMessage(userMessage: string, context: DdrContext): Promise<string>;
}

/**
 * Chat service for the DDR AI Assistant.
 *
 * Current Architecture:
 * - Uses a modular mock response service that dynamically reads the DDR dashboard context.
 * - Simulates a realistic inference latency (350ms - 550ms) to render "Thinking..." indicator.
 *
 * Future Backend / NLP Model Integration:
 * When the backend NLP / LLM endpoint is ready, simply replace the body of sendMessage
 * with the actual fetch call:
 *
 * ```ts
 * const response = await fetch('/api/ddr/chat', {
 *   method: 'POST',
 *   headers: { 'Content-Type': 'application/json' },
 *   body: JSON.stringify({ message: userMessage, context }),
 * });
 * const data = await response.json();
 * return data.reply;
 * ```
 */
export const chatService: ChatService = {
  async sendMessage(userMessage: string, context: DdrContext): Promise<string> {
    // Artificial latency to simulate NLP inference & provide realistic chat feel
    await new Promise((resolve) => setTimeout(resolve, 450));
    return generateMockDdrResponse(userMessage, context);
  },
};
