import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Loader2, Sparkles, Wrench } from 'lucide-react';
import { useIntl } from 'react-intl';
import { MessageContent } from '@/components/insights/message-content';
import { useDataChat } from '@/app/hooks/use-insights';
import type { ChatTurn, ToolCall } from '@/app/api/insights';
import { accentBtn } from '@/ui-elements/brutalist';
import { surfaces } from '@/ui-elements/tokens';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/ui-elements/ui/sheet';

type ChatMessage = ChatTurn & { tools?: ToolCall[] };

export function RythChat({ isPrivileged, rowClassName, labelClassName }: {
  isPrivileged: boolean;
  rowClassName: string;
  labelClassName: string;
}) {
  const intl = useIntl();
  const chat = useDataChat(isPrivileged ? 'organization' : 'personal');
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const thread = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const title = intl.formatMessage({ defaultMessage: 'Talk to Ryth' });

  useEffect(() => {
    if (open && thread.current) thread.current.scrollTop = thread.current.scrollHeight;
  }, [open, messages, chat.isPending, chat.isError]);

  const addAnswer = (answer: string, tools: ToolCall[]) =>
    setMessages((current) => [...current, { role: 'assistant', content: answer, tools }]);

  const send = (value: string) => {
    const question = value.trim();
    if (!question || chat.isPending) return;
    const history = messages.slice(-8).map(({ role, content }) => ({ role, content }));
    setMessages((current) => [...current, { role: 'user', content: question }]);
    setInput('');
    chat.mutate({ question, history }, { onSuccess: (res) => addAnswer(res.answer, res.toolCalls) });
  };

  const suggestions = isPrivileged ? [
    intl.formatMessage({ defaultMessage: 'Which models cost the most?' }),
    intl.formatMessage({ defaultMessage: 'Which destinations violate policy?' }),
  ] : [intl.formatMessage({ defaultMessage: 'Summarize my AI usage.' })];

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className={`${rowClassName} w-full`} aria-label={title} title={title}>
        <Sparkles size={16} className="shrink-0 text-[var(--brutalist-accent)]" aria-hidden="true" />
        <span className={labelClassName}>{title}</span>
      </SheetTrigger>
      <SheetContent className="gap-0 motion-reduce:transition-none" style={{ ...surfaces.field, width: 'min(440px, 100vw)', maxWidth: 'none' }} initialFocus={(type) => type === 'touch' ? undefined : composer.current}>
        <SheetHeader className="shrink-0 gap-1 border-b p-4 pr-12" style={surfaces.panel}>
          <SheetTitle className="m-0 flex items-center gap-2 border-0 p-0 text-[16px] font-bold text-[var(--brutalist-fg)]">
            <Sparkles size={18} className="shrink-0 text-[var(--brutalist-accent)]" aria-hidden="true" />
            {title}
          </SheetTitle>
          <SheetDescription className="text-[12px] tracking-normal text-[var(--brutalist-fg)] normal-case opacity-75">
            {intl.formatMessage({ defaultMessage: 'Ask about AI usage, spend, and risk.' })}
          </SheetDescription>
        </SheetHeader>

        <div ref={thread} role="log" aria-live="polite" className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
          {messages.length === 0 && (
            <div className="flex flex-wrap gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className="min-h-8 border px-2 py-1 text-left text-[12px] font-medium tracking-normal normal-case"
                  onClick={() => {
                    send(suggestion);
                    composer.current?.focus();
                  }}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}
          {messages.map((message, index) => message.role === 'user' ? (
            <p key={index} className="ml-auto w-fit max-w-[90%] whitespace-pre-wrap border px-3 py-2 text-[13px] wrap-anywhere tracking-normal normal-case" style={surfaces.panel}>
              {message.content}
            </p>
          ) : (
            <div key={index} className="border-l-2 border-[var(--brutalist-accent)] pl-3 wrap-anywhere">
              <MessageContent answer={message.content} />
              {!!message.tools?.length && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5 opacity-75">
                  <Wrench size={12} aria-hidden="true" />
                  {message.tools.map((tool, i) => <span key={i} className="border px-1.5 py-0.5 text-[10px]">{tool.name}</span>)}
                </div>
              )}
            </div>
          ))}
          {chat.isPending && (
            <p className="flex items-center gap-2 text-[12px] tracking-normal normal-case opacity-75">
              <Loader2 size={14} className="motion-safe:animate-spin" aria-hidden="true" />
              {intl.formatMessage({ defaultMessage: 'Analyzing usage…' })}
            </p>
          )}
          {chat.isError && (
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-[12px] tracking-normal normal-case">{intl.formatMessage({ defaultMessage: '⚠ The data agent could not be reached.' })}</p>
              <button
                type="button"
                className="px-2 py-1"
                onClick={() => chat.variables && chat.mutate(chat.variables, { onSuccess: (res) => addAnswer(res.answer, res.toolCalls) })}
              >
                {intl.formatMessage({ defaultMessage: 'Try again' })}
              </button>
            </div>
          )}
        </div>

        <div className="shrink-0 border-t p-3" style={surfaces.panel}>
          <form
            className="flex items-end gap-2 border p-1.5 focus-within:ring-1 focus-within:ring-[var(--brutalist-accent)]"
            style={surfaces.field}
            onSubmit={(event) => {
              event.preventDefault();
              send(input);
            }}
          >
            <textarea
              ref={composer}
              rows={2}
              maxLength={2000}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
                event.preventDefault();
                send(input);
              }}
              placeholder={intl.formatMessage({ defaultMessage: 'Ask about your AI usage…' })}
              aria-label={intl.formatMessage({ defaultMessage: 'Ask about your AI usage…' })}
              className="min-w-0 flex-1 resize-none border-0 bg-transparent p-1.5 text-[13px] focus:outline-none"
            />
            <button type="submit" disabled={chat.isPending || !input.trim()} aria-label={intl.formatMessage({ defaultMessage: 'Send' })} className="grid size-9 shrink-0 place-items-center border p-0 disabled:opacity-50" style={accentBtn}>
              <ArrowUp size={18} aria-hidden="true" />
            </button>
          </form>
        </div>
      </SheetContent>
    </Sheet>
  );
}
