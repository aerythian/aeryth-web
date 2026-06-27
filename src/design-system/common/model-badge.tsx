import { Badge } from "@/design-system/ui/badge";
import { ModelProvider } from "@/lib/types";

interface ModelBadgeProps {
  model: string;
  provider?: ModelProvider;
  className?: string;
}

export function ModelBadge({ model, provider, className }: ModelBadgeProps) {
  const providerColors: Record<ModelProvider, string> = {
    OpenAI: "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400",
    Anthropic: "bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400",
    Google: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400",
    Mistral: "bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400",
    DeepSeek: "bg-pink-100 text-pink-800 dark:bg-pink-900/30 dark:text-pink-400",
  };

  return (
    <Badge
      variant="outline"
      className={`${provider ? providerColors[provider] : ""} ${className || ""}`}
    >
      {model}
    </Badge>
  );
}
