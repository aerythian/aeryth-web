import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "@/app/theme/theme-provider";

const LABELS = { light: "LIGHT", dark: "DARK", system: "AUTO" } as const;

export function ThemeToggle() {
  const { mode, cycle } = useTheme();
  const Icon = mode === "light" ? Sun : mode === "dark" ? Moon : Monitor;

  return (
    <button
      onClick={cycle}
      className="flex items-center gap-2 px-3 py-2 border-2 transition-all duration-100"
      style={{
        backgroundColor: "var(--brutalist-bg)",
        borderColor: "var(--brutalist-border)",
        color: "var(--brutalist-fg)",
      }}
      title={`Theme: ${LABELS[mode]} — click to change`}
    >
      <Icon className="h-4 w-4" />
      <span className="text-xs font-bold tracking-widest">{LABELS[mode]}</span>
    </button>
  );
}
