export type RiskLevel = 'low' | 'medium' | 'high';

export type ModelProvider = 'OpenAI' | 'Anthropic' | 'Google' | 'Mistral' | 'DeepSeek';

export interface User {
  id: string;
  name: string;
  email: string;
  team: string;
  avatar?: string;
  riskScore: number;
  lastActivity: string;
  activeDays: number;
  totalPrompts: number;
  totalConversations: number;
  avgPromptLength: number;
  avgSessionLength: number;
}

export interface Prompt {
  id: string;
  userId: string;
  conversationId: string;
  model: string;
  provider: ModelProvider;
  content: string;
  response?: string;
  tokens: number;
  riskLevel: RiskLevel;
  riskCategories: string[];
  createdAt: string;
  quality?: {
    score: number;
    strengths: string[];
    weaknesses: string[];
  };
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  model: string;
  promptCount: number;
  startedAt: string;
  lastActivity: string;
  totalTokens: number;
}

export interface UsageMetric {
  date: string;
  prompts: number;
  conversations: number;
  users: number;
  tokens: number;
}

export interface ModelUsage {
  model: string;
  provider: ModelProvider;
  requests: number;
  users: number;
  share: number;
  trend: number[];
}

export interface RiskEvent {
  id: string;
  userId: string;
  promptId: string;
  category: string;
  severity: RiskLevel;
  description: string;
  createdAt: string;
  resolved: boolean;
}

export interface RiskCategory {
  name: string;
  count: number;
  severity: RiskLevel;
  description: string;
}

export interface DashboardStats {
  activeUsers: number;
  totalPrompts: number;
  totalConversations: number;
  modelsUsed: number;
  sensitivePrompts: number;
  riskScore: number;
}

export interface ActivityEvent {
  id: string;
  userId: string;
  type: 'prompt' | 'conversation' | 'risk_event';
  description: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

/** Billing plan tiers (mirrors backend). */
export type Plan = 'free' | 'starter' | 'business' | 'enterprise';
