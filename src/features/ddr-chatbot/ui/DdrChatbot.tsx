import { type FormEvent, useEffect, useRef, useState } from 'react';
import { chatService } from '../api/chatService';
import { createChatMessage } from '../model/chatUtils';
import {
  DEFAULT_SUGGESTED_QUESTIONS,
  type ChatMessage,
  type DdrContext,
  type SuggestedQuestion,
} from '../model/types';

interface DdrChatbotProps {
  context: DdrContext;
  suggestedQuestions?: SuggestedQuestion[];
}

function renderMessageContent(text: string) {
  const lines = text.split('\n');
  return lines.map((line, idx) => {
    const trimmed = line.trim();
    if (!trimmed) {
      return <div key={idx} style={{ height: '6px' }} />;
    }

    if (trimmed.startsWith('### ')) {
      return (
        <h4 key={idx} className="ddr-chat-heading">
          {trimmed.replace('### ', '')}
        </h4>
      );
    }

    // Format bold segments: **text**
    const parts = line.split(/(\*\*.*?\*\*)/g);
    const formattedParts = parts.map((part, pIdx) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return <strong key={pIdx}>{part.slice(2, -2)}</strong>;
      }
      return part;
    });

    if (trimmed.startsWith('• ') || trimmed.startsWith('- ')) {
      return (
        <div key={idx} className="ddr-chat-bullet">
          <span className="bullet-dot">•</span>
          <span>{formattedParts}</span>
        </div>
      );
    }

    return (
      <p key={idx} className="ddr-chat-para">
        {formattedParts}
      </p>
    );
  });
}

export function DdrChatbot({ context, suggestedQuestions = DEFAULT_SUGGESTED_QUESTIONS }: DdrChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    createChatMessage(
      'assistant',
      `Hello! I'm your **DDR AI Assistant** for wellbore **${context.well}** on **${context.reportDate}**.\n\n` +
        `Ask me anything about today's drilling progress, 24-hour footage, mud properties, BHA summary, operational hours, or safety incidents.`,
      'welcome',
    ),
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom of message list on new messages or thinking state
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isThinking, isOpen]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
    }
  }, [isOpen]);

  const handleSend = async (messageText?: string) => {
    const textToSend = (messageText ?? input).trim();
    if (!textToSend || isThinking) return;

    const userMsg = createChatMessage('user', textToSend, 'user');

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsThinking(true);

    try {
      const replyText = await chatService.sendMessage(textToSend, context);
      const assistantMsg = createChatMessage('assistant', replyText, 'assistant');
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      const errorMsg = createChatMessage(
        'assistant',
        'Unable to analyze the report at this moment. Please try again.',
        'err',
      );
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleFormSubmit = (e: FormEvent) => {
    e.preventDefault();
    void handleSend();
  };

  const handleClearChat = () => {
    setMessages([
      createChatMessage(
        'assistant',
        `Chat cleared. I'm ready to answer questions about the Daily Drilling Report for **${context.well}** on **${context.reportDate}**.`,
        'welcome',
      ),
    ]);
  };

  return (
    <>
      {/* Floating Trigger Button */}
      <button
        type="button"
        className={`ddr-chatbot-launcher ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? 'Minimize DDR AI Assistant' : 'Open DDR AI Assistant'}
        title="DDR AI Assistant"
      >
        <span className="ddr-chatbot-launcher-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" />
            <rect x="4" y="8" width="16" height="12" rx="2" />
            <circle cx="9" cy="13" r="1.25" fill="currentColor" />
            <circle cx="15" cy="13" r="1.25" fill="currentColor" />
            <path d="M9 17h6" />
          </svg>
        </span>
        <span className="ddr-chatbot-launcher-label">DDR AI Assistant</span>
        <span className="ddr-chatbot-launcher-dot" />
      </button>

      {/* Floating Chatbot Panel */}
      {isOpen && (
        <section
          className="ddr-chatbot-window"
          role="region"
          aria-label="DDR AI Assistant Window"
        >
          {/* Header */}
          <div className="ddr-chatbot-header">
            <div className="ddr-chatbot-header-info">
              <div className="ddr-chatbot-avatar" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 2a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2 2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z" />
                  <rect x="4" y="8" width="16" height="12" rx="2" />
                  <circle cx="9" cy="13" r="1.25" fill="currentColor" />
                  <circle cx="15" cy="13" r="1.25" fill="currentColor" />
                  <path d="M9 17h6" />
                </svg>
              </div>
              <div>
                <h3 className="ddr-chatbot-title">DDR AI Assistant</h3>
                <span className="ddr-chatbot-context-tag">
                  {context.well} · {context.reportDate}
                </span>
              </div>
            </div>

            <div className="ddr-chatbot-header-actions">
              <button
                type="button"
                className="ddr-chatbot-btn-icon"
                onClick={handleClearChat}
                title="Clear conversation"
                aria-label="Clear conversation"
              >
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="1 4 1 10 7 10" />
                  <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                </svg>
              </button>
              <button
                type="button"
                className="ddr-chatbot-btn-icon"
                onClick={() => setIsOpen(false)}
                title="Close assistant"
                aria-label="Close assistant"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>

          {/* Suggested Questions Section */}
          <div className="ddr-chatbot-suggestions">
            <span className="ddr-chatbot-suggestions-title">Suggested Inquiries:</span>
            <div className="ddr-chatbot-suggestions-list">
              {suggestedQuestions.map((q) => (
                <button
                  key={q.id}
                  type="button"
                  className="ddr-chatbot-suggestion-chip"
                  onClick={() => void handleSend(q.query)}
                  disabled={isThinking}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>

          {/* Messages Body */}
          <div className="ddr-chatbot-messages" aria-live="polite">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`ddr-chat-bubble-row ${msg.role === 'user' ? 'user' : 'assistant'}`}
              >
                {msg.role === 'assistant' && (
                  <div className="ddr-chat-bubble-avatar" aria-hidden="true">
                    AI
                  </div>
                )}
                <div className={`ddr-chat-bubble ${msg.role === 'user' ? 'user' : 'assistant'}`}>
                  <div className="ddr-chat-bubble-text">{renderMessageContent(msg.content)}</div>
                  <span className="ddr-chat-bubble-time">{msg.timestamp}</span>
                </div>
              </div>
            ))}

            {isThinking && (
              <div className="ddr-chat-bubble-row assistant">
                <div className="ddr-chat-bubble-avatar" aria-hidden="true">
                  AI
                </div>
                <div className="ddr-chat-bubble assistant thinking">
                  <div className="ddr-chat-typing-indicator" aria-label="Thinking...">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="ddr-chat-thinking-label">Analyzing DDR context…</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Footer Input Form */}
          <form className="ddr-chatbot-footer" onSubmit={handleFormSubmit}>
            <input
              ref={inputRef}
              type="text"
              className="ddr-chatbot-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about drilling, footage, mud, BHA…"
              disabled={isThinking}
              aria-label="Message for DDR AI Assistant"
            />
            <button
              type="submit"
              className="ddr-chatbot-send-btn"
              disabled={!input.trim() || isThinking}
              aria-label="Send message"
              title="Send message"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="22" y1="2" x2="11" y2="13" />
                <polygon points="22 2 15 22 11 13 2 9 22 2" />
              </svg>
            </button>
          </form>
        </section>
      )}
    </>
  );
}
