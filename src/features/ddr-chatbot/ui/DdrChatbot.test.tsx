import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { chatService } from '../api/chatService';
import type { DdrContext } from '../model/types';
import { DdrChatbot } from './DdrChatbot';

describe('<DdrChatbot />', () => {
  const mockContext: DdrContext = {
    well: 'L1',
    reportDate: '2026-11-26',
    currentDepth: '4500.0 ft MD',
    footage24h: '0.0 ft / day',
    currentOperation: 'Standby / Routine',
    safetyIncidents: '0 Anomalies',
  };

  beforeEach(() => {
    window.HTMLElement.prototype.scrollIntoView = vi.fn();
  });

  it('renders the floating launcher button in closed state initially', () => {
    render(<DdrChatbot context={mockContext} />);
    const launcherBtn = screen.getByRole('button', { name: /Open DDR AI Assistant/i });
    expect(launcherBtn).toBeInTheDocument();
    expect(screen.getByText('DDR AI Assistant')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /DDR AI Assistant Window/i })).not.toBeInTheDocument();
  });

  it('opens floating chatbot window when launcher is clicked', async () => {
    const user = userEvent.setup();
    render(<DdrChatbot context={mockContext} />);

    await user.click(screen.getByRole('button', { name: /Open DDR AI Assistant/i }));

    expect(screen.getByRole('region', { name: /DDR AI Assistant Window/i })).toBeInTheDocument();
    expect(screen.getByText(/L1 · 2026-11-26/)).toBeInTheDocument();
    expect(screen.getByText(/Ask me anything about today's drilling progress/i)).toBeInTheDocument();
  });

  it('displays suggested questions chips', async () => {
    const user = userEvent.setup();
    render(<DdrChatbot context={mockContext} />);

    await user.click(screen.getByRole('button', { name: /Open DDR AI Assistant/i }));

    expect(screen.getByRole('button', { name: /Summarize today's drilling report/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /What is the current drilling status\?/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /How much footage was drilled today\?/i })).toBeInTheDocument();
  });

  it('sends question when clicking a suggested chip and receives assistant reply', async () => {
    const user = userEvent.setup();
    vi.spyOn(chatService, 'sendMessage').mockResolvedValueOnce(
      'For wellbore L1 on 2026-11-26, the recorded 24-hour footage drilled is 0.0 ft / day.',
    );

    render(<DdrChatbot context={mockContext} />);
    await user.click(screen.getByRole('button', { name: /Open DDR AI Assistant/i }));

    const footageChip = screen.getByRole('button', { name: /How much footage was drilled today\?/i });
    await user.click(footageChip);

    await waitFor(() => {
      expect(
        screen.getByText(/For wellbore L1 on 2026-11-26, the recorded 24-hour footage drilled is 0.0 ft \/ day\./i),
      ).toBeInTheDocument();
    });
  });

  it('validates empty inputs and sends user typed message', async () => {
    const user = userEvent.setup();
    vi.spyOn(chatService, 'sendMessage').mockResolvedValueOnce('Drilling status is Standby / Routine.');

    render(<DdrChatbot context={mockContext} />);
    await user.click(screen.getByRole('button', { name: /Open DDR AI Assistant/i }));

    const input = screen.getByRole('textbox', { name: /Message for DDR AI Assistant/i });
    const sendBtn = screen.getByRole('button', { name: /Send message/i });

    // Send button disabled when empty
    expect(sendBtn).toBeDisabled();

    // Type spaces only -> remains disabled
    await user.type(input, '   ');
    expect(sendBtn).toBeDisabled();

    // Type valid message
    await user.clear(input);
    await user.type(input, 'status');
    expect(sendBtn).toBeEnabled();

    // Submit form
    await user.click(sendBtn);

    await waitFor(() => {
      expect(screen.getByText('Drilling status is Standby / Routine.')).toBeInTheDocument();
    });
  });

  it('clears conversation when clear chat button is clicked', async () => {
    const user = userEvent.setup();
    render(<DdrChatbot context={mockContext} />);
    await user.click(screen.getByRole('button', { name: /Open DDR AI Assistant/i }));

    const clearBtn = screen.getByRole('button', { name: /Clear conversation/i });
    await user.click(clearBtn);

    expect(screen.getByText(/Chat cleared/i)).toBeInTheDocument();
  });

  it('closes assistant when close button is clicked', async () => {
    const user = userEvent.setup();
    render(<DdrChatbot context={mockContext} />);
    await user.click(screen.getByRole('button', { name: /Open DDR AI Assistant/i }));

    const closeBtn = screen.getByRole('button', { name: /Close assistant/i });
    await user.click(closeBtn);

    expect(screen.queryByRole('region', { name: /DDR AI Assistant Window/i })).not.toBeInTheDocument();
  });
});
