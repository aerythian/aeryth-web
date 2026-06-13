"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { motion } from "motion/react";

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: string;
  icon: LucideIcon;
  trend?: "up" | "down" | "neutral";
}

export function MetricCard({ title, value, change, icon: Icon, trend }: MetricCardProps) {
  const trendColor =
    trend === "up" ? "text-emerald-500 dark:text-emerald-400" :
    trend === "down" ? "text-rose-500 dark:text-rose-400" :
    "text-muted-foreground";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.4,
        ease: [0.16, 1, 0.3, 1],
      }}
    >
      <Card className="elevated-card group overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-primary/5">
        <CardHeader className="space-y-0 pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                {title}
              </p>
            </div>
            <div className="rounded-lg bg-primary/10 p-2 transition-colors duration-300 group-hover:bg-primary/15">
              <Icon className="h-4 w-4 text-primary" strokeWidth={2} />
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-1 pb-6">
          <div className="metric-value text-3xl font-bold tracking-tighter">
            {value}
          </div>
          {change && (
            <p className={`text-xs font-medium ${trendColor}`}>
              {change}
            </p>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}
