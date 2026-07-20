import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/ui-elements/ui/sheet';
import { Badge } from '@/ui-elements/ui/badge';
import { Separator } from '@/ui-elements/ui/separator';
import { RiskBadge } from '@/ui-elements/common/risk-badge';
import { ModelBadge } from '@/ui-elements/common/model-badge';
import { Prompt } from '@/types';
import { Calendar, User, FileText, Sparkles } from 'lucide-react';
import { useIntl } from 'react-intl';

interface PromptDrawerProps {
  prompt: Prompt | null;
  open: boolean;
  onClose: () => void;
}

export function PromptDrawer({ prompt, open, onClose }: PromptDrawerProps) {
  const intl = useIntl();
  if (!prompt) return null;

  const formatDate = (dateString: string) => {
    return intl.formatDate(dateString, {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="sm:max-w-2xl overflow-y-auto p-0">
        <div className="pt-4">
          <SheetHeader>
            <SheetTitle>{intl.formatMessage({ defaultMessage: 'Prompt details' })}</SheetTitle>
            <SheetDescription>
              {intl.formatMessage({ defaultMessage: 'Detailed information and analysis of this prompt' })}
            </SheetDescription>
          </SheetHeader>
        </div>

        <div className="px-6 pb-6 space-y-6">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" />
              <span>{formatDate(prompt.createdAt)}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <User className="h-4 w-4" />
              <span>{prompt.userId || intl.formatMessage({ defaultMessage: 'Unknown user' })}</span>
            </div>
            <div className="flex items-center gap-2">
              <ModelBadge model={prompt.model} provider={prompt.provider} />
              <RiskBadge level={prompt.riskLevel} />
              <Badge variant="outline">
                {intl.formatMessage(
                  { defaultMessage: '{count, plural, one {# token} other {# tokens}}' },
                  { count: prompt.tokens },
                )}
              </Badge>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <h3 className="font-semibold">{intl.formatMessage({ defaultMessage: 'Prompt content' })}</h3>
            </div>
            <div className="rounded-lg bg-muted p-4">
              <p className="text-sm whitespace-pre-wrap">{prompt.content}</p>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              <h3 className="font-semibold">{intl.formatMessage({ defaultMessage: 'AI response' })}</h3>
            </div>
            <div className="rounded-lg bg-muted p-4">
              <p className="text-sm whitespace-pre-wrap">{prompt.response}</p>
            </div>
          </div>

          {prompt.riskCategories && prompt.riskCategories.length > 0 && (
            <>
              <Separator />
              <div className="space-y-3">
                <h3 className="font-semibold">{intl.formatMessage({ defaultMessage: 'Risk categories' })}</h3>
                <div className="flex flex-wrap gap-2">
                  {prompt.riskCategories.map((category) => (
                    <Badge key={category} variant="destructive">
                      {category}
                    </Badge>
                  ))}
                </div>
              </div>
            </>
          )}

          {prompt.quality && (
            <>
              <Separator />
              <div className="space-y-3">
                <h3 className="font-semibold">{intl.formatMessage({ defaultMessage: 'Quality analysis' })}</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">
                      {intl.formatMessage({ defaultMessage: 'Quality score:' })}
                    </span>
                    <Badge variant="outline">{intl.formatNumber(prompt.quality.score)}/100</Badge>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-[var(--brutalist-muted)]">
                      {intl.formatMessage({ defaultMessage: 'Strengths:' })}
                    </h4>
                    <ul className="list-disc list-inside space-y-1">
                      {prompt.quality.strengths.map((strength, i) => (
                        <li key={i} className="text-sm text-muted-foreground">
                          {strength}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-sm font-bold text-[var(--brutalist-fg)] underline decoration-2">
                      {intl.formatMessage({ defaultMessage: 'Weaknesses:' })}
                    </h4>
                    <ul className="list-disc list-inside space-y-1">
                      {prompt.quality.weaknesses.map((weakness, i) => (
                        <li key={i} className="text-sm text-muted-foreground">
                          {weakness}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
