import { API_CONFIG } from '@/app/api/endpoints';
import { authStore } from '@/app/auth/auth-store';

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

class InsightsService {
  private authHeader(): HeadersInit {
    const token = authStore.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  async getRecommendations(): Promise<RecommendationsResult> {
    const res = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.ai.recommendations}`, {
      headers: { ...this.authHeader() },
    });
    if (!res.ok) throw new Error('Failed to fetch recommendations');
    return res.json();
  }

  async chat(question: string, history: ChatTurn[] = []): Promise<ChatResult> {
    const res = await fetch(`${API_CONFIG.baseUrl}${API_CONFIG.endpoints.ai.chat}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...this.authHeader() },
      body: JSON.stringify({ question, history }),
    });
    if (!res.ok) throw new Error('Failed to reach the data agent');
    return res.json();
  }
}

export const insightsService = new InsightsService();
