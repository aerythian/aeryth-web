import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/design-system/ui/sheet";
import { Badge } from "@/design-system/ui/badge";
import { Separator } from "@/design-system/ui/separator";
import { RiskBadge } from "@/design-system/common/risk-badge";
import { ModelBadge } from "@/design-system/common/model-badge";
import { Prompt } from "@/lib/types";
import { users } from "@/lib/mock";
import { Calendar, User, FileText, Sparkles } from "lucide-react";

interface PromptDrawerProps {
  prompt: Prompt | null;
  open: boolean;
  onClose: () => void;
}

export function PromptDrawer({ prompt, open, onClose }: PromptDrawerProps) {
  if (!prompt) return null;

  const user = users.find(u => u.id === prompt.userId);
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent className="sm:max-w-2xl overflow-y-auto p-0">
        <div className="pt-4">
          <SheetHeader>
            <SheetTitle>Prompt Details</SheetTitle>
            <SheetDescription>
              Detailed information and analysis of this prompt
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
              <span>{user?.name || 'Unknown User'}</span>
            </div>
            <div className="flex items-center gap-2">
              <ModelBadge model={prompt.model} provider={prompt.provider} />
              <RiskBadge level={prompt.riskLevel} />
              <Badge variant="outline">{prompt.tokens} tokens</Badge>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              <h3 className="font-semibold">Prompt Content</h3>
            </div>
            <div className="rounded-lg bg-muted p-4">
              <p className="text-sm whitespace-pre-wrap">{prompt.content}</p>
            </div>
          </div>

          <Separator />

          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              <h3 className="font-semibold">AI Response</h3>
            </div>
            <div className="rounded-lg bg-muted p-4">
              <p className="text-sm whitespace-pre-wrap">{prompt.response}</p>
            </div>
          </div>

          {prompt.riskCategories && prompt.riskCategories.length > 0 && (
            <>
              <Separator />
              <div className="space-y-3">
                <h3 className="font-semibold">Risk Categories</h3>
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
                <h3 className="font-semibold">Quality Analysis</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-muted-foreground">Quality Score:</span>
                    <Badge variant="outline">{prompt.quality.score}/100</Badge>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-green-600 dark:text-green-400">Strengths:</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {prompt.quality.strengths.map((strength, i) => (
                        <li key={i} className="text-sm text-muted-foreground">{strength}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-sm font-medium text-orange-600 dark:text-orange-400">Weaknesses:</h4>
                    <ul className="list-disc list-inside space-y-1">
                      {prompt.quality.weaknesses.map((weakness, i) => (
                        <li key={i} className="text-sm text-muted-foreground">{weakness}</li>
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
