import { ModelUsage } from "../types";

export const modelUsage: ModelUsage[] = [
  {
    model: "GPT-5.5",
    provider: "OpenAI",
    requests: 2145,
    users: 18,
    share: 42.9,
    trend: [320, 380, 420, 450, 440, 460, 480, 500, 520, 530, 540, 560, 580, 595]
  },
  {
    model: "Claude Sonnet",
    provider: "Anthropic",
    requests: 1523,
    users: 16,
    share: 30.5,
    trend: [180, 200, 220, 240, 260, 280, 300, 310, 320, 330, 340, 350, 360, 370]
  },
  {
    model: "Gemini Pro",
    provider: "Google",
    requests: 789,
    users: 12,
    share: 15.8,
    trend: [80, 90, 100, 110, 120, 130, 135, 140, 145, 150, 155, 160, 165, 170]
  },
  {
    model: "Mistral Large",
    provider: "Mistral",
    requests: 345,
    users: 8,
    share: 6.9,
    trend: [30, 35, 40, 45, 50, 55, 60, 62, 65, 68, 70, 72, 74, 76]
  },
  {
    model: "DeepSeek V3",
    provider: "DeepSeek",
    requests: 198,
    users: 5,
    share: 3.9,
    trend: [10, 12, 14, 16, 18, 20, 22, 24, 26, 28, 30, 32, 34, 36]
  }
];
