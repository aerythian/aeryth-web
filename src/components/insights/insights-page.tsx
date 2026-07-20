import { useEffect, useRef, useState } from 'react';
import {
  Lightbulb,
  Send,
  Sparkles,
  RefreshCw,
  Wrench,
  Bot,
  User as UserIcon,
  ChevronDown,
  ChevronRight,
  ListChecks,
} from 'lucide-react';
import { MessageContent } from '@/components/insights/message-content';
import { Card } from '@/ui-elements';
import { useRecommendations, useDataChat } from '@/app/hooks/use-insights';
import type { Severity, ToolCall } from '@/app/api/insights';
import { useIntl } from 'react-intl';

const FG = 'var(--brutalist-fg)';
const MUTED = 'var(--brutalist-muted)';
const ACCENT = 'var(--brutalist-accent)';
const barStyle = { backgroundColor: 'var(--brutalist-grid)', borderColor: 'var(--brutalist-border)' };

const SEV_COLORS: Record<Severity, string> = {
  critical: 'var(--brutalist-fg)',
  high: 'var(--brutalist-mono-fg)',
  medium: 'var(--brutalist-muted)',
  low: 'var(--brutalist-subtle)',
};
const SEV_ORDER: Severity[] = ['critical', 'high', 'medium', 'low'];

interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
  tools?: ToolCall[];
  error?: boolean;
}

export function InsightsPage() {
  const intl = useIntl();
  const { data: recs, isLoading: recsLoading, isError: recsError, refetch, isFetching } = useRecommendations();
  const chat = useDataChat();

  const [openRec, setOpenRec] = useState<number | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const threadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll the thread container only — never the whole page.
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, chat.isPending]);

  const send = (q: string) => {
    const question = q.trim();
    if (!question || chat.isPending) return;
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, { role: 'user', content: question }]);
    setInput('');
    chat.mutate(
      { question, history },
      {
        onSuccess: (res) =>
          setMessages((prev) => [...prev, { role: 'assistant', content: res.answer, tools: res.toolCalls }]),
        onError: () =>
          setMessages((prev) => [
            ...prev,
            {
              role: 'assistant',
              content: intl.formatMessage({ defaultMessage: '⚠ The data agent could not be reached.' }),
              error: true,
            },
          ]),
      },
    );
  };

  const sortedRecs = [...(recs?.recommendations ?? [])].sort(
    (a, b) => SEV_ORDER.indexOf(a.severity) - SEV_ORDER.indexOf(b.severity),
  );
  const suggestions = [
    intl.formatMessage({ defaultMessage: 'Top 5 users by total cost' }),
    intl.formatMessage({ defaultMessage: 'Personal vs. professional vs. ambiguous prompt split' }),
  ];

  return (
    <div className="max-w-[1260px] mx-auto space-y-8">
      {/* HEADER */}
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-3">
            <Sparkles className="h-7 w-7" style={{ color: ACCENT }} />
            <h1 className="text-3xl font-bold tracking-tight" style={{ color: FG }}>
              {intl.formatMessage({ defaultMessage: 'AI Insights' })}
            </h1>
          </div>
          <p className="text-xs tracking-widest mt-2" style={{ color: MUTED }}>
            {intl.formatMessage({
              defaultMessage: 'Model-driven recommendations and a natural-language agent over your data',
            })}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
        {/* RECOMMENDATIONS */}
        <Card>
          <div className="p-5 border-b-2 flex items-center justify-between" style={barStyle}>
            <div>
              <div className="flex items-center gap-2">
                <Lightbulb className="h-4 w-4" style={{ color: ACCENT }} />
                <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
                  {intl.formatMessage({ defaultMessage: 'RECOMMENDATIONS' })}
                </h2>
              </div>
              <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
                {recs?.source === 'rules'
                  ? intl.formatMessage({
                      defaultMessage: 'Rule-based (AI rate-limited) · derived from aggregated metrics',
                    })
                  : intl.formatMessage({
                      defaultMessage: 'AI-generated from aggregated usage, risk, and classification metrics',
                    })}
              </p>
            </div>
            <button
              onClick={() => refetch()}
              disabled={isFetching}
              className="flex items-center gap-2 px-3 py-2 text-xs font-bold tracking-widest border-2 disabled:opacity-40"
              style={{ borderColor: 'var(--brutalist-border)', color: FG }}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin' : ''}`} />{' '}
              {intl.formatMessage({ defaultMessage: 'REGENERATE' })}
            </button>
          </div>

          <div className="p-5">
            {recsLoading || isFetching ? (
              <div className="grid grid-cols-1 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="h-32 animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
                ))}
              </div>
            ) : recsError ? (
              <div
                className="py-10 text-center text-xs font-bold tracking-widest underline decoration-2"
                style={{ color: 'var(--brutalist-fg)' }}
              >
                {intl.formatMessage({ defaultMessage: 'COULD NOT GENERATE RECOMMENDATIONS · CHECK THE AI SERVICE' })}
              </div>
            ) : sortedRecs.length === 0 ? (
              <div className="py-10 text-center text-xs tracking-widest" style={{ color: MUTED }}>
                {intl.formatMessage({ defaultMessage: 'NO RECOMMENDATIONS' })}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {sortedRecs.map((r, i) => {
                  const color = SEV_COLORS[r.severity];
                  const severityLabel =
                    r.severity === 'critical'
                      ? intl.formatMessage({ defaultMessage: 'CRITICAL' })
                      : r.severity === 'high'
                        ? intl.formatMessage({ defaultMessage: 'HIGH' })
                        : r.severity === 'medium'
                          ? intl.formatMessage({ defaultMessage: 'MEDIUM' })
                          : intl.formatMessage({ defaultMessage: 'LOW' });
                  const isOpen = openRec === i;
                  const hasSteps = (r.steps?.length ?? 0) > 0;
                  return (
                    <Card key={i} className="flex flex-col" style={{ borderLeft: `4px solid ${color}` }}>
                      <div
                        role="button"
                        tabIndex={0}
                        onClick={() => setOpenRec(isOpen ? null : i)}
                        className="p-4 flex flex-col gap-2"
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="text-xs font-bold tracking-widest px-2 py-0.5 border"
                            style={{ color, borderColor: color }}
                          >
                            {severityLabel}
                          </span>
                          <span className="text-xs tracking-widest font-mono" style={{ color: MUTED }}>
                            {r.category.toUpperCase()}
                          </span>
                        </div>
                        <div className="flex items-start gap-2">
                          {isOpen ? (
                            <ChevronDown className="h-4 w-4 mt-0.5 shrink-0" style={{ color: ACCENT }} />
                          ) : (
                            <ChevronRight className="h-4 w-4 mt-0.5 shrink-0" style={{ color: MUTED }} />
                          )}
                          <h3 className="text-sm font-bold" style={{ color: FG }}>
                            {r.title}
                          </h3>
                        </div>
                        <p className="text-xs leading-relaxed pl-6" style={{ color: MUTED }}>
                          {r.finding}
                        </p>
                        <div className="mt-1 flex items-start gap-2 text-xs leading-relaxed pl-6" style={{ color: FG }}>
                          <span style={{ color: ACCENT }}>→</span>
                          <span>{r.recommendation}</span>
                        </div>
                        <div className="mt-1 flex items-center justify-between pl-6">
                          {r.metric ? (
                            <span className="text-xs font-mono tracking-widest" style={{ color }}>
                              ▣ {r.metric}
                            </span>
                          ) : (
                            <span />
                          )}
                          {hasSteps && !isOpen && (
                            <span className="text-xs tracking-widest" style={{ color: ACCENT }}>
                              {intl.formatMessage({ defaultMessage: 'HOW TO FIX →' })}
                            </span>
                          )}
                        </div>
                      </div>

                      {isOpen && (
                        <div className="px-4 pb-4 pl-10" style={{ borderTop: `1px solid ${color}` }}>
                          <div
                            className="flex items-center gap-2 text-xs font-bold tracking-widest mt-3 mb-2"
                            style={{ color: ACCENT }}
                          >
                            <ListChecks className="h-3.5 w-3.5" />{' '}
                            {intl.formatMessage({ defaultMessage: 'ACTION PLAN' })}
                          </div>
                          {hasSteps ? (
                            <ol className="space-y-2">
                              {r.steps!.map((step, k) => (
                                <li key={k} className="flex gap-3 text-xs leading-relaxed" style={{ color: FG }}>
                                  <span className="font-mono font-bold shrink-0" style={{ color }}>
                                    {String(k + 1).padStart(2, '0')}
                                  </span>
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ol>
                          ) : (
                            <p className="text-xs tracking-widest" style={{ color: MUTED }}>
                              {intl.formatMessage({ defaultMessage: 'NO DETAILED STEPS AVAILABLE' })}
                            </p>
                          )}
                        </div>
                      )}
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </Card>

        {/* CHAT TO YOUR DATA */}
        <Card>
          <div className="p-5 border-b-2" style={barStyle}>
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4" style={{ color: ACCENT }} />
              <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
                {intl.formatMessage({ defaultMessage: 'CHAT TO YOUR DATA' })}
              </h2>
            </div>
            <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
              {intl.formatMessage({
                defaultMessage: 'Ask in natural language — the agent runs SQL and falls back to semantic search',
              })}
            </p>
          </div>

          {/* THREAD */}
          <div ref={threadRef} className="p-5 space-y-4 min-h-[200px] max-h-[600px] overflow-y-auto">
            {messages.length === 0 && (
              <div className="py-6">
                <p className="text-xs tracking-widest mb-3" style={{ color: MUTED }}>
                  {intl.formatMessage({ defaultMessage: 'TRY ASKING' })}
                </p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="px-3 py-2 text-xs border text-left"
                      style={{
                        borderColor: 'var(--brutalist-border)',
                        color: FG,
                        backgroundColor: 'var(--brutalist-grid)',
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((m, i) => (
              <div key={i} className="flex gap-3">
                <div className="shrink-0 mt-0.5">
                  {m.role === 'user' ? (
                    <div
                      className="h-7 w-7 flex items-center justify-center border"
                      style={{ borderColor: 'var(--brutalist-border)', color: MUTED }}
                    >
                      <UserIcon className="h-4 w-4" />
                    </div>
                  ) : (
                    <div
                      className="h-7 w-7 flex items-center justify-center border"
                      style={{ borderColor: ACCENT, color: ACCENT }}
                    >
                      <Bot className="h-4 w-4" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  {m.role === 'user' ? (
                    <p className="text-sm font-mono" style={{ color: FG }}>
                      {m.content}
                    </p>
                  ) : m.error ? (
                    <p className="text-sm font-bold underline decoration-2" style={{ color: 'var(--brutalist-fg)' }}>
                      {m.content}
                    </p>
                  ) : (
                    <>
                      <MessageContent answer={m.content} />
                      {m.tools && m.tools.length > 0 && (
                        <div
                          className="mt-2 flex items-center flex-wrap gap-2 text-xs tracking-widest"
                          style={{ color: MUTED }}
                        >
                          <Wrench className="h-3 w-3" />
                          {m.tools.map((t, j) => (
                            <span
                              key={j}
                              className="font-mono px-1.5 py-0.5 border"
                              style={{ borderColor: 'var(--brutalist-border)' }}
                            >
                              {t.name}
                            </span>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            ))}

            {chat.isPending && (
              <div className="flex gap-3">
                <div
                  className="h-7 w-7 flex items-center justify-center border shrink-0"
                  style={{ borderColor: ACCENT, color: ACCENT }}
                >
                  <Bot className="h-4 w-4" />
                </div>
                <div className="flex items-center gap-1 mt-2.5">
                  <span
                    className="h-1.5 w-1.5 rounded-full animate-bounce [animation-delay:-0.3s]"
                    style={{ backgroundColor: ACCENT }}
                  />
                  <span
                    className="h-1.5 w-1.5 rounded-full animate-bounce [animation-delay:-0.15s]"
                    style={{ backgroundColor: ACCENT }}
                  />
                  <span className="h-1.5 w-1.5 rounded-full animate-bounce" style={{ backgroundColor: ACCENT }} />
                </div>
              </div>
            )}
          </div>

          {/* INPUT */}
          <div className="p-5 border-t-2" style={barStyle}>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
              className="flex gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={intl.formatMessage({ defaultMessage: 'Ask anything about your AI usage…' })}
                aria-label={intl.formatMessage({ defaultMessage: 'Ask about your AI usage' })}
                className="flex-1 px-4 py-3 text-sm font-mono outline-none border-2"
                style={{ backgroundColor: 'var(--brutalist-bg)', borderColor: 'var(--brutalist-border)', color: FG }}
              />
              <button
                type="submit"
                disabled={chat.isPending || !input.trim()}
                className="flex items-center gap-2 px-6 py-3 text-xs font-bold tracking-widest border-2 disabled:opacity-40"
                style={{ backgroundColor: ACCENT, borderColor: ACCENT, color: 'var(--brutalist-bg)' }}
              >
                <Send className="h-4 w-4" /> {intl.formatMessage({ defaultMessage: 'SEND' })}
              </button>
            </form>
          </div>
        </Card>
      </div>
    </div>
  );
}
