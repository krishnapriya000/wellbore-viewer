export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

export interface DdrContext {
  well: string;
  reportDate: string;
  currentDepth: string;
  footage24h: string;
  currentOperation: string;
  safetyIncidents: string;
  hasActivityLog?: boolean;
  hasTimeBreakdown?: boolean;
  hasMudProperties?: boolean;
  hasBhaSummary?: boolean;
  depthUnit?: 'ft' | 'm';
}

export interface SuggestedQuestion {
  id: string;
  label: string;
  query: string;
}

export const DEFAULT_SUGGESTED_QUESTIONS: SuggestedQuestion[] = [
  {
    id: 'sq-summary',
    label: "Summarize today's drilling report",
    query: "Summarize today's drilling report.",
  },
  {
    id: 'sq-status',
    label: 'What is the current drilling status?',
    query: 'What is the current drilling status?',
  },
  {
    id: 'sq-footage',
    label: 'How much footage was drilled today?',
    query: 'How much footage was drilled today?',
  },
  {
    id: 'sq-time',
    label: 'Explain today’s operational time breakdown',
    query: 'Explain today’s operational time breakdown.',
  },
  {
    id: 'sq-mud',
    label: 'Explain the mud properties and rheology',
    query: 'Explain the mud properties and rheology.',
  },
  {
    id: 'sq-bha',
    label: 'What is the current BHA configuration?',
    query: 'What is the current BHA configuration?',
  },
  {
    id: 'sq-safety',
    label: 'Are there any safety incidents today?',
    query: 'Are there any safety incidents today?',
  },
];
