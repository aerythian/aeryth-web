import { RiskEvent, RiskCategory } from "../types";

export const riskEvents: RiskEvent[] = [
  {
    id: "risk-1",
    userId: "2",
    promptId: "prompt-7",
    category: "Personal Data",
    severity: "high",
    description: "Prompt contains potential PII (email, phone, SSN)",
    createdAt: "2026-06-13T09:15:00Z",
    resolved: false
  },
  {
    id: "risk-2",
    userId: "6",
    promptId: "prompt-9",
    category: "Credentials",
    severity: "high",
    description: "API keys detected in prompt content",
    createdAt: "2026-06-13T10:00:00Z",
    resolved: false
  },
  {
    id: "risk-3",
    userId: "12",
    promptId: "prompt-15",
    category: "Financial Data",
    severity: "medium",
    description: "Financial projections shared with external model",
    createdAt: "2026-06-12T15:30:00Z",
    resolved: true
  },
  {
    id: "risk-4",
    userId: "9",
    promptId: "prompt-6",
    category: "HR Data",
    severity: "high",
    description: "Employee salary information in prompt",
    createdAt: "2026-06-12T17:00:00Z",
    resolved: false
  },
  {
    id: "risk-5",
    userId: "19",
    promptId: "prompt-8",
    category: "HR Data",
    severity: "high",
    description: "Termination letter containing sensitive employee data",
    createdAt: "2026-06-12T14:00:00Z",
    resolved: false
  },
  {
    id: "risk-6",
    userId: "2",
    promptId: "prompt-17",
    category: "Personal Data",
    severity: "medium",
    description: "Customer data privacy concern",
    createdAt: "2026-06-11T10:30:00Z",
    resolved: true
  },
  {
    id: "risk-7",
    userId: "20",
    promptId: "prompt-10",
    category: "Contracts",
    severity: "high",
    description: "NDA-covered information shared",
    createdAt: "2026-06-10T08:45:00Z",
    resolved: false
  }
];

export const riskCategories: RiskCategory[] = [
  {
    name: "Personal Data",
    count: 23,
    severity: "high",
    description: "PII, emails, phone numbers, addresses"
  },
  {
    name: "Financial Data",
    count: 15,
    severity: "medium",
    description: "Revenue, forecasts, budgets, salary info"
  },
  {
    name: "HR Data",
    count: 18,
    severity: "high",
    description: "Employee records, performance reviews, terminations"
  },
  {
    name: "Contracts",
    count: 8,
    severity: "high",
    description: "Legal agreements, NDAs, proprietary terms"
  },
  {
    name: "Credentials",
    count: 12,
    severity: "high",
    description: "API keys, passwords, access tokens"
  }
];
