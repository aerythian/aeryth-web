import { UsageMetric } from "../types";

// Generate usage data for the last 30 days
export const usageMetrics: UsageMetric[] = Array.from({ length: 30 }, (_, i) => {
  const date = new Date();
  date.setDate(date.getDate() - (29 - i));

  const basePrompts = 150;
  const variation = Math.floor(Math.random() * 100) - 50;
  const prompts = basePrompts + variation + i * 2; // Slight upward trend

  return {
    date: date.toISOString().split('T')[0],
    prompts,
    conversations: Math.floor(prompts / 3),
    users: Math.min(20, Math.floor(prompts / 10) + 8),
    tokens: prompts * (Math.floor(Math.random() * 200) + 300)
  };
});
