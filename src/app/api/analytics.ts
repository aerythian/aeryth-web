import { apiClient } from '@/app/api/client';
import { endpoints } from '@/app/api/endpoints';

export interface AnalyticsSummary {
  totalCostUsd: number;
  totalCo2g: number;
  totalTokens: number;
  eventCount: number;
  activeUsers: number;
  byModel: {
    model: string;
    provider: string;
    count: number;
    costUsd: number;
  }[];
  shadowToolCount: number;
  topUsers: {
    userId: string;
    costUsd: number;
  }[];
}

export interface UsageTrendPoint {
  date: string;
  eventCount: number;
  costUsd: number;
  tokens: number;
}

export interface UserUsageRow {
  userId: string;
  eventCount: number;
  costUsd: number;
  co2g: number;
  tokens: number;
  modelCount: number;
  shadowCount: number;
}

export interface ToolStatusSlice {
  status: string;
  count: number;
}

export interface UserModelRow {
  model: string;
  provider: string | null;
  count: number;
  costUsd: number;
  tokens: number;
}

export interface ModelUsageRow {
  model: string;
  provider: string | null;
  requests: number;
  userCount: number;
  costUsd: number;
  co2g: number;
  tokensIn: number;
  tokensOut: number;
  tokens: number;
  avgLatencyMs: number;
  shadowCount: number;
}

export interface ModelTrendPoint {
  date: string;
  model: string;
  eventCount: number;
}

export interface EvaluationMetrics {
  requests: number;
  exceptions: number;
  sensitive: number;
  costUsd: number;
}

export interface EvaluationRow extends EvaluationMetrics {
  name: string | null;
}

export interface UsageEvaluation {
  days: number;
  totals: EvaluationMetrics;
  models: EvaluationRow[];
  workspaces: EvaluationRow[];
  workloads: EvaluationRow[];
  domains: EvaluationRow[];
}

export interface RiskSummary {
  totalEvents: number;
  approvedEvents: number;
  unapprovedEvents: number;
  shadowEvents: number;
  unknownEvents: number;
  policyViolationEvents: number;
  policyViolationShare: number;
  policyViolationUsers: number;
  policyViolationDestinations: number;
  policyViolationTokensIn: number;
  policyViolationCostUsd: number;
  shadowShare: number;
  shadowCostUsd: number;
  shadowUsers: number;
  shadowHosts: number;
  shadowTokensIn: number;
  personalUseEvents: number;
  personalUseShare: number;
  classification: { classification: string; count: number }[];
}

export interface ShadowHost {
  host: string;
  provider: string | null;
  count: number;
  costUsd: number;
  tokensIn: number;
  userCount: number;
}

export interface ShadowUser {
  userId: string;
  shadowCount: number;
  costUsd: number;
  hostCount: number;
  shadowTokensIn: number;
  personalUseEvents: number;
  totalEvents: number;
}

export interface RiskProviderRow {
  provider: string;
  approved: number;
  unapproved: number;
  shadow: number;
  unknown: number;
  total: number;
}

export interface RiskModelRow {
  model: string;
  provider: string | null;
  approved: number;
  unapproved: number;
  shadow: number;
  unknown: number;
  total: number;
}

export interface UserShadowHostRow {
  host: string;
  provider: string | null;
  count: number;
  tokensIn: number;
  costUsd: number;
}

export interface RiskTrendPoint {
  date: string;
  approved: number;
  unapproved: number;
  shadow: number;
  unknown: number;
}

export interface PromptUserRow {
  userId: string;
  totalEvents: number;
  personalEvents: number;
  ambiguousEvents: number;
  professionalEvents: number;
  sensitiveEvents: number;
  capturedEvents: number;
  avgSensitivity: number;
}

export interface SensitiveCategory {
  category: string;
  count: number;
}

export interface PromptSearchHit {
  eventRef: string;
  userId: string | null;
  similarity: number;
  text: string | null;
  classification: string | null;
  riskLevel: string | null;
  sensitivityScore: number | null;
  categories: string[] | null;
  model: string | null;
  provider: string | null;
  tokensIn: number | null;
  ts: string | null;
}

export interface PromptSearchResult {
  query: string;
  results: PromptSearchHit[];
}

export type ProcessingMode = 'rgpd' | 'full';

export interface ProcessingPolicy {
  mode: ProcessingMode;
  legalBasis: string | null;
  dpiaRef: string | null;
  cseInformed: boolean;
  updatedAt: string | null;
}

export interface UpdateProcessingPolicyInput {
  mode: ProcessingMode;
  legalBasis?: string;
  dpiaRef?: string;
  cseInformed?: boolean;
}

/** Comma-join a team's member ids for the `userIds` query param (undefined when empty). */
const teamParam = (userIds?: string[] | null) => (userIds && userIds.length ? userIds.join(',') : undefined);

const a = endpoints.analytics;

export const analyticsService = {
  getSummary: (userIds?: string[] | null) =>
    apiClient.get<AnalyticsSummary>(a.summary, { params: { userIds: teamParam(userIds) } }),

  getTimeseries: (days = 30, userIds?: string[] | null) =>
    apiClient.get<UsageTrendPoint[]>(a.timeseries, { params: { days, userIds: teamParam(userIds) } }),

  getUsers: () => apiClient.get<UserUsageRow[]>(a.users),

  getToolStatus: () => apiClient.get<ToolStatusSlice[]>(a.toolStatus),

  getUserModels: (userId: string) => apiClient.get<UserModelRow[]>(`${a.users}/${encodeURIComponent(userId)}/models`),

  getModels: () => apiClient.get<ModelUsageRow[]>(a.models),

  getModelsTimeseries: (days = 30) => apiClient.get<ModelTrendPoint[]>(a.modelsTimeseries, { params: { days } }),

  getEvaluation: (days: number, workspaceId?: string) =>
    apiClient.get<UsageEvaluation>(a.evaluation, { params: { days, workspaceId } }),

  getRiskSummary: () => apiClient.get<RiskSummary>(a.riskSummary),

  getShadowHosts: () => apiClient.get<ShadowHost[]>(a.riskShadowHosts),

  getShadowUsers: () => apiClient.get<ShadowUser[]>(a.riskShadowUsers),

  getUserShadowHosts: (userId: string) =>
    apiClient.get<UserShadowHostRow[]>(`${a.users}/${encodeURIComponent(userId)}/shadow-hosts`),

  getRiskByProvider: () => apiClient.get<RiskProviderRow[]>(a.riskByProvider),

  getRiskByModel: () => apiClient.get<RiskModelRow[]>(a.riskByModel),

  getRiskTimeseries: (days = 30) => apiClient.get<RiskTrendPoint[]>(a.riskTimeseries, { params: { days } }),

  getPromptUsers: () => apiClient.get<PromptUserRow[]>(a.promptUsers),

  getPromptCategories: () => apiClient.get<SensitiveCategory[]>(a.promptCategories),

  getProcessingPolicy: () => apiClient.get<ProcessingPolicy>(a.processingPolicy),

  updateProcessingPolicy: (input: UpdateProcessingPolicyInput) =>
    apiClient.post<ProcessingPolicy>(a.processingPolicy, input),

  searchPrompts: (query: string, k = 10, userId?: string | null) =>
    apiClient.post<PromptSearchResult>(endpoints.content.search, { query, k, ...(userId ? { userId } : {}) }),
};
