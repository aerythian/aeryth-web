import { useEffect, useRef, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ArrowUp, Bot, Loader2, Plus, Sparkles } from 'lucide-react';
import { useIntl } from 'react-intl';
import { insightsService, type ChatTurn } from '@/app/api/insights';
import { MessageContent } from '@/components/insights/message-content';
import { accentBtn, card, DANGER, field } from '@/ui-elements/brutalist';

const accent = 'var(--brutalist-accent)';
const muted = 'var(--brutalist-muted)';

export function DashboardAssistant({ isPrivileged }: { isPrivileged: boolean }) {
  const intl = useIntl();
  const [turns, setTurns] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState('');
  const [partial, setPartial] = useState('');
  const showingPartial = partial.length > 0;
  const thread = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const activeRequest = useRef<AbortController | null>(null);
  const chat = useMutation({
    mutationFn: ({ question, history }: { question: string; history: ChatTurn[] }) => {
      const controller = new AbortController();
      activeRequest.current = controller;
      return insightsService.dashboardChat(question, history, (delta) => setPartial((text) => text + delta), controller.signal);
    },
    onSuccess: (result) => setTurns((current) => [
      ...current,
      { role: 'assistant', content: result.answer },
    ]),
    onSettled: () => {
      activeRequest.current = null;
      setPartial('');
    },
  });

  useEffect(() => () => activeRequest.current?.abort(), []);

  useEffect(() => {
    const log = thread.current;
    const latest = log?.lastElementChild;
    if (log && latest) {
      log.scrollTop += latest.getBoundingClientRect().top - log.getBoundingClientRect().top;
    }
  }, [turns, chat.isPending, showingPartial]);

  const send = (value: string) => {
    const question = value.trim();
    if (!question || chat.isPending) return;
    const history = turns.slice(-8);
    setTurns((current) => [...current, { role: 'user', content: question }]);
    setInput('');
    chat.mutate({ question, history });
  };

  const suggestions = isPrivileged ? [
    intl.formatMessage({ defaultMessage: 'Which models cost the most?' }),
    intl.formatMessage({ defaultMessage: 'Which destinations violate policy?' }),
    intl.formatMessage({ defaultMessage: 'Which teams use AI the most?' }),
  ] : [intl.formatMessage({ defaultMessage: 'Summarize my AI usage.' })];

  return (
    <section
      aria-labelledby="dashboard-agent-title"
      className="relative flex min-w-0 flex-col border-2 border-t-[3px]"
      style={{ ...card, borderTopColor: accent }}
    >
      <div className="flex min-w-0 items-start justify-between gap-3 px-4 pt-4 sm:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center border" style={{ ...accentBtn, color: 'var(--brutalist-bg)' }}>
            <Bot size={20} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 id="dashboard-agent-title" className="text-base font-bold leading-tight">
              {intl.formatMessage({ defaultMessage: 'Aeryth Assistant' })}
            </h2>
            <p className="mt-0.5 text-xs" style={{ color: muted }}>
              {isPrivileged
                ? intl.formatMessage({ defaultMessage: 'Organization analytics' })
                : intl.formatMessage({ defaultMessage: 'Personal analytics' })}
            </p>
          </div>
        </div>
        {turns.length > 0 && (
          <button
            type="button"
            className="grid size-8 shrink-0 place-items-center border p-0 disabled:opacity-50"
            style={field}
            title={intl.formatMessage({ defaultMessage: 'New conversation' })}
            aria-label={intl.formatMessage({ defaultMessage: 'New conversation' })}
            disabled={chat.isPending}
            onClick={() => {
              setTurns([]);
              setInput('');
              chat.reset();
              inputRef.current?.focus();
            }}
          >
            <Plus size={16} aria-hidden="true" />
          </button>
        )}
      </div>

      {turns.length === 0 ? (
        <div className="flex flex-1 flex-col justify-center px-4 py-6 sm:px-5">
          <p className="max-w-[24ch] text-[clamp(1.6rem,2.2vw,2.25rem)] font-bold leading-[1.12] tracking-tight">
            {intl.formatMessage({ defaultMessage: 'What would you like to know about your AI usage?' })}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => send(suggestion)}
                className="inline-flex min-h-8 items-center gap-1.5 border px-2 py-1.5 text-left text-xs transition-colors hover:bg-[var(--brutalist-grid)]"
                style={{ borderColor: 'var(--brutalist-border)', color: 'var(--brutalist-fg)' }}
              >
                <Sparkles size={12} className="shrink-0" style={{ color: accent }} aria-hidden="true" />
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div ref={thread} role="log" aria-live="polite" className="my-3 min-h-36 max-h-64 flex-1 space-y-4 overflow-y-auto px-4 py-1 sm:px-5">
          {turns.map((turn, index) => turn.role === 'user' ? (
            <div key={index} className="ml-auto w-fit max-w-[90%] whitespace-pre-wrap break-words border px-3 py-2 text-sm" style={{ backgroundColor: 'var(--brutalist-grid)', borderColor: 'var(--brutalist-border)' }}>
              {turn.content}
            </div>
          ) : (
            <div key={index} className="min-w-0 break-words border-l-2 pl-3" style={{ borderColor: accent }}>
              <MessageContent answer={turn.content} />
            </div>
          ))}
          {showingPartial ? (
            <p aria-hidden="true" className="min-w-0 whitespace-pre-wrap break-words border-l-2 pl-3 text-sm leading-relaxed normal-case tracking-normal" style={{ borderColor: accent }}>
              {partial}
            </p>
          ) : chat.isPending && (
            <div className="flex items-center gap-2 text-xs" style={{ color: muted }}>
              <Loader2 size={14} className="motion-safe:animate-spin" aria-hidden="true" />
              {intl.formatMessage({ defaultMessage: 'Analyzing usage…' })}
            </div>
          )}
          {chat.isError && (
            <div className="flex flex-wrap items-center gap-2 text-sm" style={{ color: DANGER }}>
              {intl.formatMessage({ defaultMessage: '⚠ The data agent could not be reached.' })}
              <button type="button" className="border px-2 py-1 text-xs" style={field} onClick={() => chat.variables && chat.mutate(chat.variables)}>
                {intl.formatMessage({ defaultMessage: 'Try again' })}
              </button>
            </div>
          )}
        </div>
      )}

      <form
        className="mx-4 mb-4 flex items-end gap-2 border-2 p-1.5 focus-within:ring-1 focus-within:ring-[var(--brutalist-accent)] sm:mx-5 sm:mb-5"
        style={{ backgroundColor: 'var(--brutalist-grid)', borderColor: 'var(--brutalist-accent)' }}
        onSubmit={(event) => {
          event.preventDefault();
          send(input);
        }}
      >
        <textarea
          ref={inputRef}
          rows={2}
          maxLength={2000}
          value={input}
          aria-label={intl.formatMessage({ defaultMessage: 'Ask about your AI usage…' })}
          placeholder={intl.formatMessage({ defaultMessage: 'Ask about your AI usage…' })}
          className="min-w-0 flex-1 resize-none border-0 bg-transparent p-2 text-sm focus:outline-none"
          onChange={(event) => setInput(event.target.value)}
          onKeyDown={(event) => {
            if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
            event.preventDefault();
            send(input);
          }}
        />
        <button
          type="submit"
          disabled={chat.isPending || !input.trim()}
          aria-label={intl.formatMessage({ defaultMessage: 'Send' })}
          className="grid size-9 shrink-0 place-items-center border p-0 disabled:opacity-50"
          style={accentBtn}
        >
          <ArrowUp size={18} aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}
