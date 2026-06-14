"use client";

import { Check, Zap } from "lucide-react";
import { AppLayout } from "@/components/layout/app-layout";
import { useAccount, useSetPlan } from "@/lib/hooks/use-workspace";
import { PLAN_QUOTAS, type Plan } from "@/lib/services/workspace.service";
import { card, grid, accentBtn, ghostBtn } from "@/lib/brutalist";

interface Tier {
  plan: Plan;
  price: string;
  tagline: string;
  features: string[];
}

const TIERS: Tier[] = [
  {
    plan: "free",
    price: "$0",
    tagline: "See your consumption",
    features: ["1 user", "10M tokens / month", "7-day retention", "Cost, tokens, models, CO2", "Self-serve proxy install"],
  },
  {
    plan: "starter",
    price: "$29",
    tagline: "Optimize spend",
    features: ["25 users", "100M tokens / month", "30-day retention", "Optimization & re-routing", "Alerts + CSV export"],
  },
  {
    plan: "business",
    price: "$199",
    tagline: "Cover a team",
    features: ["Seat-based users", "1B tokens / month", "390-day retention", "Shadow AI inventory", "Team attribution + chargeback"],
  },
  {
    plan: "enterprise",
    price: "Custom",
    tagline: "Govern the whole fleet",
    features: ["Unlimited", "Negotiated quota", "395+ day retention", "DPO / compliance console", "RAG perso/pro + kill-switch", "One proxy behind the VPN"],
  },
];

const ORDER: Plan[] = ["free", "starter", "business", "enterprise"];

export default function PricingPage() {
  const { data: account } = useAccount();
  const setPlan = useSetPlan();
  const current = account?.plan ?? "free";

  return (
    <AppLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        {/* HEADER */}
        <div>
          <div className="flex items-center gap-3">
            <Zap className="h-7 w-7" style={{ color: "var(--brutalist-accent)" }} />
            <h1 className="text-3xl font-bold tracking-tight" style={{ color: "var(--brutalist-fg)" }}>
              Pricing
            </h1>
          </div>
          <p className="text-xs tracking-widest mt-2" style={{ color: "var(--brutalist-muted)" }}>
            Free shows consumption. Paid unlocks optimization &amp; governance. Quota lives on the account.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {TIERS.map((tier) => {
            const isCurrent = tier.plan === current;
            const isDowngrade = ORDER.indexOf(tier.plan) < ORDER.indexOf(current);
            const q = PLAN_QUOTAS[tier.plan];
            return (
              <div
                key={tier.plan}
                className="border-2 flex flex-col"
                style={{ ...card, borderColor: isCurrent ? "var(--brutalist-accent)" : "var(--brutalist-border)" }}
              >
                <div className="p-5 border-b-2" style={grid}>
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-bold tracking-widest uppercase" style={{ color: "var(--brutalist-fg)" }}>
                      {tier.plan}
                    </h2>
                    {isCurrent && (
                      <span
                        className="px-2 py-0.5 text-9px font-bold tracking-widest border"
                        style={accentBtn}
                      >
                        CURRENT
                      </span>
                    )}
                  </div>
                  <p className="text-9px tracking-widest mt-2" style={{ color: "var(--brutalist-muted)" }}>
                    {tier.tagline.toUpperCase()}
                  </p>
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="mb-5">
                    <span className="text-3xl font-bold" style={{ color: "var(--brutalist-fg)" }}>
                      {tier.price}
                    </span>
                    {tier.price !== "Custom" && (
                      <span className="text-9px tracking-widest ml-1" style={{ color: "var(--brutalist-muted)" }}>
                        / MO
                      </span>
                    )}
                  </div>

                  <ul className="space-y-2 flex-1">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-xs" style={{ color: "var(--brutalist-fg)" }}>
                        <Check className="h-3.5 w-3.5 mt-0.5 shrink-0" style={{ color: "var(--brutalist-accent)" }} />
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    disabled={isCurrent || setPlan.isPending}
                    onClick={() => setPlan.mutate(tier.plan)}
                    className="mt-6 w-full py-3 text-xs font-bold tracking-widest border-2 disabled:opacity-60"
                    style={isCurrent ? ghostBtn : accentBtn}
                    title={`Plan: ${q.features}`}
                  >
                    {isCurrent
                      ? "ACTIVE"
                      : tier.plan === "enterprise"
                      ? "CONTACT SALES ▸"
                      : isDowngrade
                      ? "DOWNGRADE ▸"
                      : "UPGRADE ▸"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <p className="text-9px tracking-widest text-center" style={{ color: "var(--brutalist-muted)" }}>
          DEMO — NO REAL PAYMENT. PLAN SWITCH IS LOCAL FOR THE PITCH STORYLINE.
        </p>
      </div>
    </AppLayout>
  );
}
