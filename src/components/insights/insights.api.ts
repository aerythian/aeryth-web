import { apiClient } from '@/app/api/client';
import { endpoints } from '@/app/api/endpoints';

export type Severity = 'critical' | 'high' | 'medium' | 'low';

export interface Recommendation {
  title: string;
  severity: Severity;
  category: string;
  finding: string;
  recommendation: string;
  metric: string;
  steps?: string[];
}

export interface RecommendationsResult {
  generatedAt: string;
  source?: 'ai' | 'rules';
  recommendations: Recommendation[];
}

export interface ChatTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface ToolCall {
  name: string;
  args: Record<string, unknown>;
  result: unknown;
}

export interface ChatResult {
  answer: string;
  contentSearchEnabled: boolean;
  toolCalls: ToolCall[];
}

export const insightsService = {
  getRecommendations: () =>
    apiClient.get<RecommendationsResult>(endpoints.ai.recommendations),

  chat: (question: string, history: ChatTurn[] = []) =>
    apiClient.post<ChatResult>(endpoints.ai.chat, { question, history }),
};
