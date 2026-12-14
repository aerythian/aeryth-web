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
  source?: 'chatgpt' | 'ai' | 'analytics';
}

export const insightsService = {
  getRecommendations: () => apiClient.get<RecommendationsResult>(endpoints.ai.recommendations),

  chat: (question: string, history: ChatTurn[] = [], scope: 'organization' | 'personal' = 'organization') =>
    apiClient.post<ChatResult>(scope === 'organization' ? endpoints.ai.chat : endpoints.ai.dashboardChat, { question, history }),

  async dashboardChat(question: string, history: ChatTurn[], onDelta: (delta: string) => void, signal: AbortSignal) {
    const response = await apiClient.postResponse(endpoints.ai.dashboardChatStream, { question, history }, { signal });
    const reader = response.body?.getReader();
    if (!reader) throw new Error('Assistant stream is unavailable');
    const decoder = new TextDecoder();
    let buffer = '';
    let result: ChatResult | undefined;
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';
        for (const line of lines) {
          const event = JSON.parse(line) as { delta?: string; result?: ChatResult; error?: boolean };
          if (event.error) throw new Error('The assistant could not reply');
          if (event.result) result = event.result;
          if (typeof event.delta === 'string') onDelta(event.delta);
        }
      }
      if (!result) throw new Error('Assistant stream ended before the reply completed');
      return result;
    } catch (error) {
      await reader.cancel().catch(() => {});
      throw error;
    } finally {
      reader.releaseLock();
    }
  },
};
