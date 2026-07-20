import { Badge } from '@/ui-elements/ui/badge';
import { ModelProvider } from '@/types';

interface ModelBadgeProps {
  model: string;
  provider?: ModelProvider;
  className?: string;
}

export function ModelBadge({ model, provider, className }: ModelBadgeProps) {
  const providerColors: Record<ModelProvider, string> = {
    OpenAI: 'bg-[var(--brutalist-grid)] text-[var(--brutalist-fg)]',
    Anthropic: 'bg-[var(--brutalist-grid)] text-[var(--brutalist-fg)]',
    Google: 'bg-[var(--brutalist-grid)] text-[var(--brutalist-fg)]',
    Mistral: 'bg-[var(--brutalist-grid)] text-[var(--brutalist-fg)]',
    DeepSeek: 'bg-[var(--brutalist-grid)] text-[var(--brutalist-fg)]',
  };

  return (
    <Badge variant="outline" className={`${provider ? providerColors[provider] : ''} ${className || ''}`}>
      {model}
    </Badge>
  );
}
