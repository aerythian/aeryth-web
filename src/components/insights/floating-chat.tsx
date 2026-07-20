import { useEffect, useRef, useState } from 'react';
import { MessageSquare, X, Send, Bot, User as UserIcon, Wrench, Sparkles } from 'lucide-react';
import { MessageContent } from '@/components/insights/message-content';
import { Card } from '@/ui-elements';
import { useDataChat } from '@/app/hooks/use-insights';
import type { ToolCall } from '@/app/api/insights';
import { useIntl } from 'react-intl';

const FG = 'var(--brutalist-fg)';
const MUTED = 'var(--brutalist-muted)';
const ACCENT = 'var(--brutalist-accent)';
const BG = 'var(--brutalist-bg)';
const GRID = 'var(--brutalist-grid)';
const BORDER = 'var(--brutalist-border)';

interface ChatMsg {
  role: 'user' | 'assistant';
  content: string;
  tools?: ToolCall[];
  error?: boolean;
}

export function FloatingChat() {
  const intl = useIntl();
  const chat = useDataChat();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [input, setInput] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chat.isPending, open]);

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
  const suggestions = [
    intl.formatMessage({ defaultMessage: 'Top 5 users by total cost' }),
    intl.formatMessage({ defaultMessage: 'Personal vs. professional prompt split' }),
  ];

  return (
    <>
      {/* PANEL */}
      {open && (
        <Card
          className="fixed z-50 flex flex-col shadow-2xl"
          style={{
            bottom: '5.5rem',
            right: '1.5rem',
            width: 'min(400px, calc(100vw - 3rem))',
            height: 'min(560px, calc(100vh - 8rem))',
            backgroundColor: BG,
            borderColor: BORDER,
          }}
        >
          {/* HEADER */}
          <div
            className="p-4 border-b-2 flex items-center justify-between"
            style={{ backgroundColor: GRID, borderColor: BORDER }}
          >
            <div className="flex items-center gap-2">
              <Bot className="h-4 w-4" style={{ color: ACCENT }} />
              <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
                {intl.formatMessage({ defaultMessage: 'CHAT TO YOUR DATA' })}
              </h2>
            </div>
          </div>

          {/* THREAD */}
          <div className="flex-1 p-4 space-y-4 overflow-y-auto">
            {messages.length === 0 && (
              <div className="py-2">
                <div className="flex items-center gap-2 mb-3">
                  <Sparkles className="h-3.5 w-3.5" style={{ color: ACCENT }} />
                  <p className="text-xs tracking-widest" style={{ color: MUTED }}>
                    {intl.formatMessage({ defaultMessage: 'TRY ASKING' })}
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  {suggestions.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="px-3 py-2 text-xs border text-left"
                      style={{ borderColor: BORDER, color: FG, backgroundColor: GRID }}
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
                      style={{ borderColor: BORDER, color: MUTED }}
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
                            <span key={j} className="font-mono px-1.5 py-0.5 border" style={{ borderColor: BORDER }}>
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
            <div ref={bottomRef} />
          </div>

          {/* INPUT */}
          <div className="p-3 border-t-2" style={{ backgroundColor: GRID, borderColor: BORDER }}>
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
                placeholder={intl.formatMessage({ defaultMessage: 'Ask about your AI usage…' })}
                className="flex-1 px-3 py-2 text-sm font-mono outline-none border-2 min-w-0"
                style={{ backgroundColor: BG, borderColor: BORDER, color: FG }}
              />
              <button
                type="submit"
                disabled={chat.isPending || !input.trim()}
                aria-label={intl.formatMessage({ defaultMessage: 'Send' })}
                className="flex items-center justify-center px-4 py-2 border-2 disabled:opacity-40"
                style={{ backgroundColor: ACCENT, borderColor: ACCENT, color: BG }}
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </Card>
      )}

      {/* FLOATING BUTTON */}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label={
          open
            ? intl.formatMessage({ defaultMessage: 'Close AI chat' })
            : intl.formatMessage({ defaultMessage: 'Open AI chat' })
        }
        className="fixed z-50 flex items-center justify-center h-14 w-14 border-2 shadow-xl transition-transform active:scale-95"
        style={{
          bottom: '1.5rem',
          right: '1.5rem',
          backgroundColor: ACCENT,
          borderColor: ACCENT,
          color: BG,
        }}
      >
        {open ? <X className="h-6 w-6" /> : <MessageSquare className="h-6 w-6" />}
      </button>
    </>
  );
}
