import { Badge } from '@/ui-elements/ui/badge';
import { ModelProvider } from '@/types';

interface ModelBadgeProps {
  model: string;
  provider?: ModelProvider;
  className?: string;
}

export function ModelBadge({ model, provider, className }: ModelBadgeProps) {
  const providerColors: Record<ModelProvider, string> = {
    OpenAI: 'border-[var(--brutalist-border)] text-[var(--brutalist-fg)]',
    Anthropic: 'border-[var(--brutalist-border)] text-[var(--brutalist-fg)]',
    Google: 'border-[var(--brutalist-border)] text-[var(--brutalist-fg)]',
    Mistral: 'border-[var(--brutalist-border)] text-[var(--brutalist-fg)]',
    DeepSeek: 'border-[var(--brutalist-border)] text-[var(--brutalist-fg)]',
  };

  return (
    <Badge variant="outline" className={`${provider ? providerColors[provider] : ''} ${className || ''}`}>
      {model}
    </Badge>
  );
}
