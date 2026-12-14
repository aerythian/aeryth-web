import { useMemo, useRef, useState } from 'react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Search, ShieldAlert, UserX, Sparkles, Loader2, Code2, ChevronDown, ChevronRight } from 'lucide-react';
import { UserAvatar } from '@/ui-elements/common/user-avatar';
import { RiskBadge } from '@/ui-elements/common/risk-badge';
import { Button, Card } from '@/ui-elements';
import { usePromptUsers, usePromptCategories, usePromptSearch } from '@/app/hooks/use-analytics';
import { useMemberEmail } from '@/app/hooks/use-workspace';
import type { PromptSearchHit } from '@/app/api/analytics';
import type { RiskLevel } from '@/types';
import { useIntl, type IntlShape } from 'react-intl';

const FG = 'var(--brutalist-fg)';
const MUTED = 'var(--brutalist-muted)';
const ACCENT = 'var(--brutalist-accent)';
const RED = '#8b5b5b';
const GREEN = '#3d7d4d';
const AMBER = '#a87d3d';
const cardStyle = { backgroundColor: 'var(--brutalist-bg)', borderColor: 'var(--brutalist-border)' };
const barStyle = { backgroundColor: 'var(--brutalist-grid)', borderColor: 'var(--brutalist-border)' };

const CLASS_COLORS: Record<string, string> = { pro: GREEN, perso: RED, ambigu: AMBER };

// Composite personal-exposure score per user.
const personalScore = (u: { personalEvents: number; ambiguousEvents: number; sensitiveEvents: number }) =>
  u.personalEvents * 3 + u.ambiguousEvents + u.sensitiveEvents * 5;
const scoreLevel = (s: number): RiskLevel => (s >= 60 ? 'high' : s >= 20 ? 'medium' : 'low');

function ClassBadge({ value }: { value: string | null }) {
  const intl = useIntl();
  const color = value ? CLASS_COLORS[value] : undefined;
  if (!color)
    return (
      <span className="text-xs" style={{ color: MUTED }}>
        —
      </span>
    );
  return (
    <span
      style={{
        display: 'inline-block',
        color,
        border: `1px solid ${color}`,
        padding: '0.2rem 0.45rem',
        fontSize: '10px',
        fontWeight: 700,
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
        fontFamily: 'monospace',
      }}
    >
      {value === 'pro'
        ? intl.formatMessage({ defaultMessage: 'Professional' })
        : value === 'perso'
          ? intl.formatMessage({ defaultMessage: 'Personal' })
          : intl.formatMessage({ defaultMessage: 'Ambiguous' })}
    </span>
  );
}

export function PromptInvestigation() {
  const intl = useIntl();
  const { data: users, isLoading: usersLoading } = usePromptUsers();
  const { data: categories, isLoading: catsLoading } = usePromptCategories();
  const search = usePromptSearch();
  const emailFor = useMemberEmail();

  const [query, setQuery] = useState('');
  const [scope, setScope] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [riskFilter, setRiskFilter] = useState<RiskLevel | 'all'>('all');
  const searchRef = useRef<HTMLDivElement>(null);

  const userRows = useMemo(
    () =>
      (users ?? [])
        .map((user) => {
          const score = personalScore(user);
          return { ...user, score, level: scoreLevel(score) };
        })
        .sort((a, b) => b.score - a.score),
    [users],
  );
  const visibleUsers = riskFilter === 'all' ? userRows : userRows.filter((user) => user.level === riskFilter);
  const riskFilters = [
    { level: 'all', label: intl.formatMessage({ defaultMessage: 'All' }) },
    { level: 'high', label: intl.formatMessage({ defaultMessage: 'HIGH' }) },
    { level: 'medium', label: intl.formatMessage({ defaultMessage: 'MEDIUM' }) },
    { level: 'low', label: intl.formatMessage({ defaultMessage: 'LOW' }) },
  ] as const;

  const catData = useMemo(
    () =>
      [...(categories ?? [])]
        .slice(0, 10)
        .reverse()
        .map((c) => ({ ...c, label: c.category.toUpperCase() })),
    [categories],
  );

  const runSearch = (q: string, userId?: string) => {
    const t = q.trim();
    if (!t) return;
    setQuery(t);
    setExpanded(null);
    setScope(userId ?? null);
    search.mutate({ query: t, k: 12, userId });
    if (typeof window !== 'undefined') {
      requestAnimationFrame(() => searchRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
    }
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setScope(null);
    runSearch(query);
  };

  const hits = search.data?.results ?? [];

  return (
    <div className="grid grid-cols-1 items-start gap-5 lg:grid-cols-2">
      {/* SENSITIVE CATEGORIES — click a bar to search that category */}
      <Card className="order-2">
        <div className="p-5 border-b-2" style={barStyle}>
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4" style={{ color: RED }} />
            <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
              {intl.formatMessage({ defaultMessage: 'SENSITIVE CATEGORIES' })}
            </h2>
          </div>
          <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
            {intl.formatMessage({ defaultMessage: 'Data types flagged by the AI assessor · click a bar to search' })}
          </p>
        </div>
        <div className="p-5">
          {catsLoading ? (
            <div className="h-[280px] animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
          ) : catData.length === 0 ? (
            <div
              className="h-[280px] flex items-center justify-center text-center text-xs tracking-widest px-4"
              style={{ color: MUTED }}
            >
              {intl.formatMessage({ defaultMessage: 'NO SENSITIVE CATEGORIES DETECTED YET' })}
              <br />
              {intl.formatMessage({ defaultMessage: '(populated by full-mode LLM assessment)' })}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={Math.max(160, catData.length * 36)}>
              <BarChart data={catData} layout="vertical" margin={{ left: 12, right: 16 }}>
                <XAxis
                  type="number"
                  stroke={MUTED}
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <YAxis
                  type="category"
                  dataKey="label"
                  stroke={MUTED}
                  fontSize={10}
                  width={110}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'var(--brutalist-grid)' }}
                  content={({ active, payload }) =>
                    active && payload?.length ? (
                      <div className="border-2 p-3 text-xs" style={{ ...barStyle, borderColor: RED }}>
                        <div style={{ color: FG }} className="font-bold">
                          {payload[0].payload.label}
                        </div>
                        <div className="font-mono mt-1" style={{ color: RED }}>
                          {intl.formatMessage(
                            { defaultMessage: '{count, plural, one {# prompt} other {# prompts}} · click to search' },
                            { count: payload[0].payload.count },
                          )}
                        </div>
                      </div>
                    ) : null
                  }
                />
                <Bar
                  dataKey="count"
                  fill={RED}
                  cursor="pointer"
                  onClick={(d) => {
                    const entry = d as unknown as { category?: string; payload?: { category?: string } };
                    const category = entry?.category ?? entry?.payload?.category;
                    if (category) runSearch(category);
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </Card>

      {/* PERSONAL-USE LEADERBOARD — click a user to search their prompts */}
      <Card className="order-1">
        <div className="p-5 border-b-2" style={barStyle}>
          <div className="flex items-center gap-2">
            <UserX className="h-4 w-4" style={{ color: ACCENT }} />
            <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
              {intl.formatMessage({ defaultMessage: 'PERSONAL-USE LEADERBOARD' })}
            </h2>
          </div>
          <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
            {intl.formatMessage({
              defaultMessage: 'Users by personal and sensitive prompt volume · click a user to view their prompts',
            })}
          </p>
        </div>
        {usersLoading ? (
          <div className="p-5 space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-10 animate-pulse" style={{ backgroundColor: 'var(--brutalist-grid)' }} />
            ))}
          </div>
        ) : userRows.length === 0 ? (
          <div className="p-10 text-center text-xs tracking-widest" style={{ color: MUTED }}>
            {intl.formatMessage({ defaultMessage: 'NO PERSONAL USE DETECTED' })}
          </div>
        ) : (
          <>
            <div
              className="flex flex-wrap gap-2 border-b p-3"
              role="group"
              aria-label={intl.formatMessage({ defaultMessage: 'Filter by exposure level' })}
              style={{ borderColor: 'var(--brutalist-border)' }}
            >
              {riskFilters.map(({ level, label }) => {
                const count =
                  level === 'all' ? userRows.length : userRows.filter((user) => user.level === level).length;
                return (
                  <Button
                    key={level}
                    type="button"
                    size="sm"
                    variant={riskFilter === level ? 'accent' : 'ghost'}
                    aria-pressed={riskFilter === level}
                    onClick={() => setRiskFilter(level)}
                  >
                    {intl.formatMessage({ defaultMessage: '{level} · {count, number}' }, { level: label, count })}
                  </Button>
                );
              })}
            </div>
            {visibleUsers.length === 0 ? (
              <p className="m-0 p-4 text-xs">
                {intl.formatMessage({ defaultMessage: 'No users at this exposure level.' })}
              </p>
            ) : (
              <div className="max-h-[37rem] overflow-auto">
                <table>
                  <thead>
                    <tr>
                      <th>{intl.formatMessage({ defaultMessage: 'User' })}</th>
                      <th style={{ textAlign: 'right' }}>{intl.formatMessage({ defaultMessage: 'Personal' })}</th>
                      <th style={{ textAlign: 'right' }}>{intl.formatMessage({ defaultMessage: 'Ambiguous' })}</th>
                      <th style={{ textAlign: 'right' }}>{intl.formatMessage({ defaultMessage: 'Sensitive' })}</th>
                      <th style={{ textAlign: 'right' }}>{intl.formatMessage({ defaultMessage: 'Total' })}</th>
                      <th style={{ textAlign: 'right' }}>{intl.formatMessage({ defaultMessage: 'Level' })}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleUsers.map((u) => (
                      <tr key={u.userId} onClick={() => runSearch(u.userId, u.userId)} style={{ cursor: 'pointer' }}>
                        <td>
                          <div className="flex items-center gap-2">
                            <UserAvatar name={emailFor(u.userId)} />
                            <span style={{ fontWeight: 600, color: FG }}>{emailFor(u.userId)}</span>
                          </div>
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace', fontWeight: 700, color: RED }}>
                          {intl.formatNumber(u.personalEvents)}
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace', color: AMBER }}>
                          {intl.formatNumber(u.ambiguousEvents)}
                        </td>
                        <td
                          style={{
                            textAlign: 'right',
                            fontFamily: 'monospace',
                            fontWeight: 700,
                            color: u.sensitiveEvents > 0 ? RED : MUTED,
                          }}
                        >
                          {intl.formatNumber(u.sensitiveEvents)}
                        </td>
                        <td style={{ textAlign: 'right', fontFamily: 'monospace', color: MUTED }}>
                          {intl.formatNumber(u.totalEvents)}
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <RiskBadge level={u.level} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </>
        )}
      </Card>

      {/* SEMANTIC SEARCH — full width, on top */}
      <div ref={searchRef} className="border-2 lg:col-span-2 order-first" style={cardStyle}>
        <div className="p-5 border-b-2" style={barStyle}>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" style={{ color: ACCENT }} />
            <h2 className="text-sm font-bold tracking-widest" style={{ color: FG }}>
              {intl.formatMessage({ defaultMessage: 'SEMANTIC SEARCH' })}
            </h2>
          </div>
          <p className="text-xs tracking-widest mt-1" style={{ color: MUTED }}>
            {intl.formatMessage({
              defaultMessage: 'Search captured prompts by meaning — pgvector nearest-neighbor over embeddings',
            })}
          </p>
        </div>

        <div className="p-5">
          <form onSubmit={submitSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: MUTED }} />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={intl.formatMessage({
                  defaultMessage: 'e.g. customer payment details, vacation plans, source code…',
                })}
                aria-label={intl.formatMessage({ defaultMessage: 'Search captured prompts' })}
                className="w-full pl-10 pr-3 py-3 text-sm font-mono outline-none border-2"
                style={{
                  backgroundColor: 'var(--brutalist-grid)',
                  borderColor: 'var(--brutalist-border)',
                  color: FG,
                }}
              />
            </div>
            <button
              type="submit"
              disabled={search.isPending || !query.trim()}
              className="px-6 py-3 text-xs font-bold tracking-widest border-2 disabled:opacity-40"
              style={{ backgroundColor: ACCENT, borderColor: ACCENT, color: 'var(--brutalist-bg)' }}
            >
              {search.isPending
                ? intl.formatMessage({ defaultMessage: 'SEARCHING…' })
                : intl.formatMessage({ defaultMessage: 'SEARCH' })}
            </button>
          </form>

          {/* SCOPE INDICATOR */}
          {scope && (
            <div className="mt-3 flex items-center gap-2 text-xs tracking-widest" style={{ color: MUTED }}>
              <span>{intl.formatMessage({ defaultMessage: 'SCOPED TO USER' })}</span>
              <span className="font-mono px-2 py-0.5 border" style={{ color: ACCENT, borderColor: ACCENT }}>
                {emailFor(scope)}
              </span>
              <button
                onClick={() => {
                  setScope(null);
                  runSearch(query);
                }}
                className="px-2 py-0.5 border text-xs"
                style={{ color: MUTED, borderColor: 'var(--brutalist-border)' }}
              >
                {intl.formatMessage({ defaultMessage: 'SEARCH ALL ✕' })}
              </button>
            </div>
          )}

          {/* RESULTS */}
          <div className="mt-5">
            {search.isPending ? (
              <div
                className="flex items-center justify-center gap-2 py-12 text-xs tracking-widest"
                style={{ color: MUTED }}
              >
                <Loader2 className="h-4 w-4 animate-spin" />{' '}
                {intl.formatMessage({ defaultMessage: 'EMBEDDING QUERY · SEARCHING VECTORS' })}
              </div>
            ) : search.isError ? (
              <div className="py-10 text-center text-xs tracking-widest" style={{ color: RED }}>
                {intl.formatMessage({ defaultMessage: 'SEARCH FAILED' })}
              </div>
            ) : !search.data ? (
              <div className="py-12 text-center text-xs tracking-widest" style={{ color: MUTED }}>
                {intl.formatMessage({ defaultMessage: 'ENTER A QUERY, OR CLICK A CATEGORY / USER ABOVE' })}
              </div>
            ) : hits.length === 0 ? (
              <div className="py-12 text-center text-xs tracking-widest" style={{ color: MUTED }}>
                {intl.formatMessage(
                  { defaultMessage: 'NO MATCHING PROMPTS · {query}' },
                  { query: search.data.query.toUpperCase() },
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="text-xs tracking-widest mb-3" style={{ color: MUTED }}>
                  {scope
                    ? intl.formatMessage(
                        { defaultMessage: '{count, plural, one {# RESULT} other {# RESULTS}} FOR {user}' },
                        { count: hits.length, user: emailFor(scope).toUpperCase() },
                      )
                    : intl.formatMessage(
                        { defaultMessage: '{count, plural, one {# RESULT} other {# RESULTS}} FOR “{query}”' },
                        { count: hits.length, query: search.data.query },
                      )}
                </div>
                {hits.map((h) => (
                  <SearchHit
                    key={h.eventRef}
                    hit={h}
                    emailFor={emailFor}
                    open={expanded === h.eventRef}
                    onToggle={() => setExpanded(expanded === h.eventRef ? null : h.eventRef)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

type PayloadKind = 'prompt' | 'telemetry' | 'structured' | 'text' | 'empty';
interface ParsedPayload {
  kind: PayloadKind;
  label: string | null; // chip label for non-conversational payloads
  preview: string; // human-readable text to show
  raw: string | null; // full raw body for "view raw"
}

function messageText(content: unknown): string {
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .map((p) => (typeof p === 'string' ? p : ((p as { text?: string })?.text ?? '')))
      .filter(Boolean)
      .join(' ');
  }
  return '';
}

/** Turn a raw captured request body into a structured, human-readable view. */
function parsePayload(raw: string | null, intl: IntlShape): ParsedPayload {
  if (!raw || !raw.trim()) {
    return {
      kind: 'empty',
      label: null,
      preview: intl.formatMessage({ defaultMessage: '[encrypted — raw prompt purged or unavailable]' }),
      raw,
    };
  }
  const trimmed = raw.trim();
  if (trimmed[0] !== '{' && trimmed[0] !== '[') {
    return { kind: 'text', label: null, preview: trimmed, raw: trimmed };
  }

  let obj: Record<string, unknown>;
  try {
    obj = JSON.parse(trimmed);
  } catch {
    return { kind: 'text', label: null, preview: trimmed, raw: trimmed };
  }

  // Claude Code / proxy telemetry bodies — collapse to a summary, never dump.
  if (Array.isArray((obj as { events?: unknown[] }).events)) {
    const events = (obj as { events: { event_data?: { event_name?: string }; event_type?: string }[] }).events;
    const names = events.map((e) => e?.event_data?.event_name ?? e?.event_type).filter(Boolean) as string[];
    const uniq = Array.from(new Set(names));
    return {
      kind: 'telemetry',
      label: intl.formatMessage({ defaultMessage: 'Telemetry payload' }),
      preview: intl.formatMessage(
        {
          defaultMessage:
            '{count, plural, one {# client telemetry event} other {# client telemetry events}} · {names}{more, select, yes {…} other {}}',
        },
        { count: events.length, names: uniq.slice(0, 4).join(', '), more: uniq.length > 4 ? 'yes' : 'no' },
      ),
      raw: trimmed,
    };
  }

  // Chat-completion request (OpenAI / Anthropic / OpenRouter)
  if (Array.isArray((obj as { messages?: unknown[] }).messages)) {
    const msgs = (obj as { messages: { role?: string; content?: unknown }[] }).messages;
    const text = msgs
      .filter((m) => m && m.role !== 'assistant')
      .map((m) => messageText(m.content))
      .filter(Boolean)
      .join('\n\n');
    if (text) return { kind: 'prompt', label: null, preview: text, raw: trimmed };
  }

  // Gemini request (contents[].parts[].text)
  if (Array.isArray((obj as { contents?: unknown[] }).contents)) {
    const contents = (obj as { contents: { parts?: { text?: string }[] }[] }).contents;
    const text = contents
      .map((c) =>
        Array.isArray(c?.parts)
          ? c.parts
              .map((p) => p?.text)
              .filter(Boolean)
              .join(' ')
          : '',
      )
      .filter(Boolean)
      .join('\n\n');
    if (text) return { kind: 'prompt', label: null, preview: text, raw: trimmed };
  }

  if (typeof (obj as { prompt?: unknown }).prompt === 'string') {
    return { kind: 'prompt', label: null, preview: (obj as { prompt: string }).prompt, raw: trimmed };
  }
  if (typeof (obj as { input?: unknown }).input === 'string') {
    return { kind: 'prompt', label: null, preview: (obj as { input: string }).input, raw: trimmed };
  }

  return {
    kind: 'structured',
    label: intl.formatMessage({ defaultMessage: 'Structured payload' }),
    preview: Object.keys(obj).join(', '),
    raw: trimmed,
  };
}

function prettyRaw(raw: string | null, intl: IntlShape): string {
  if (!raw) return '';
  let out = raw;
  try {
    out = JSON.stringify(JSON.parse(raw), null, 2);
  } catch {
    /* keep as-is */
  }
  return out.length > 6000 ? `${out.slice(0, 6000)}\n${intl.formatMessage({ defaultMessage: '… (truncated)' })}` : out;
}

function SearchHit({
  hit,
  emailFor,
  open,
  onToggle,
}: {
  hit: PromptSearchHit;
  emailFor: (id: string | null | undefined) => string;
  open: boolean;
  onToggle: () => void;
}) {
  const intl = useIntl();
  const sim = Math.round(hit.similarity * 100);
  const date = hit.ts
    ? intl.formatDate(hit.ts, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    : '—';
  const parsed = parsePayload(hit.text, intl);
  const isPrompt = parsed.kind === 'prompt' || parsed.kind === 'text';

  return (
    <div
      className="border"
      style={{ backgroundColor: 'var(--brutalist-grid)', borderColor: open ? ACCENT : 'var(--brutalist-border)' }}
    >
      {/* HEADER */}
      <div
        role="button"
        tabIndex={0}
        onClick={onToggle}
        className="w-full text-left px-4 py-3 block"
        style={{ cursor: 'pointer' }}
      >
        <div className="flex items-center gap-3 flex-wrap">
          {open ? (
            <ChevronDown className="h-4 w-4 shrink-0" style={{ color: ACCENT }} />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0" style={{ color: MUTED }} />
          )}
          <span className="font-mono font-bold text-sm" style={{ color: ACCENT, minWidth: '2.75rem' }}>
            {intl.formatNumber(sim / 100, { style: 'percent', maximumFractionDigits: 0 })}
          </span>
          <ClassBadge value={hit.classification} />
          {hit.riskLevel && <RiskBadge level={hit.riskLevel as RiskLevel} />}
          {parsed.label && (
            <span
              className="flex items-center gap-1 text-xs font-mono px-2 py-0.5 border tracking-widest"
              style={{ color: MUTED, borderColor: 'var(--brutalist-border)' }}
            >
              <Code2 className="h-3 w-3" /> {parsed.label.toUpperCase()}
            </span>
          )}
          {hit.categories?.map((c) => (
            <span key={c} className="text-xs font-mono px-2 py-0.5 border" style={{ color: RED, borderColor: RED }}>
              {c}
            </span>
          ))}
          <span className="ml-auto text-xs tracking-widest font-mono" style={{ color: MUTED }}>
            {emailFor(hit.userId)} · {hit.model ?? '—'} · {date}
          </span>
        </div>

        {/* PREVIEW (clamped when collapsed) */}
        <p
          className="mt-2 text-sm font-mono pl-7"
          style={{
            color: isPrompt ? FG : MUTED,
            fontStyle: isPrompt ? 'normal' : 'italic',
            opacity: parsed.kind === 'empty' ? 0.5 : 1,
            whiteSpace: open && isPrompt ? 'pre-wrap' : 'normal',
            display: open ? 'block' : '-webkit-box',
            WebkitLineClamp: open ? 'unset' : 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
          }}
        >
          {parsed.preview}
        </p>
      </div>

      {/* EXPANDED DETAIL */}
      {open && (
        <div className="px-4 pb-4 pl-11">
          <div className="flex items-center gap-3 text-xs font-mono tracking-widest mb-2" style={{ color: MUTED }}>
            {hit.tokensIn != null && (
              <span>
                {intl.formatMessage(
                  { defaultMessage: '{count} TOKENS' },
                  { count: intl.formatNumber(hit.tokensIn, { notation: 'compact', maximumFractionDigits: 1 }) },
                )}
              </span>
            )}
            {hit.provider && <span>{hit.provider.toUpperCase()}</span>}
            {hit.sensitivityScore != null && (
              <span>
                {intl.formatMessage({ defaultMessage: 'SENSITIVITY {score, number}' }, { score: hit.sensitivityScore })}
              </span>
            )}
            <span>
              {intl.formatMessage({ defaultMessage: 'REF {reference}' }, { reference: hit.eventRef.slice(0, 8) })}
            </span>
          </div>
          {parsed.raw && (
            <details>
              <summary className="text-xs font-bold tracking-widest cursor-pointer" style={{ color: ACCENT }}>
                {intl.formatMessage({ defaultMessage: 'RAW PAYLOAD' })}
              </summary>
              <pre
                className="mt-2 text-xs p-3 overflow-auto max-h-80"
                style={{
                  backgroundColor: 'var(--brutalist-bg)',
                  border: '1px solid var(--brutalist-border)',
                  color: MUTED,
                }}
              >
                {prettyRaw(parsed.raw, intl)}
              </pre>
            </details>
          )}
        </div>
      )}
    </div>
  );
}
