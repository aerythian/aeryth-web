import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "@/app/theme/theme-provider";
import { Button } from "@/ui-elements";

const LABELS = { light: "LIGHT", dark: "DARK", system: "AUTO" } as const;

export function ThemeToggle() {
  const { mode, cycle } = useTheme();
  const Icon = mode === "light" ? Sun : mode === "dark" ? Moon : Monitor;

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={cycle}
      title={`Theme: ${LABELS[mode]} — click to change`}
    >
      <Icon className="h-4 w-4" />
      <span className="text-xs font-bold tracking-widest">{LABELS[mode]}</span>
    </Button>
  );
}
