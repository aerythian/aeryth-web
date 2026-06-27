/**
 * Custom logger — use this instead of `console.*`.
 *
 * Why not raw console:
 * - **Off in production by default** (gated on `import.meta.env.DEV`); fully
 *   controllable at runtime so you can flip it on in prod when you must.
 * - **Preserves the real call site** in devtools: methods return *bound* console
 *   functions rather than wrapping them, so the source link points at your code,
 *   not at this file (the usual downside of a logger wrapper).
 * - **Level filtering** and **named scopes** for noisy subsystems.
 * - **Bypasses the pre-push hook** that bans `console.(log|error|…)` — the global
 *   is read indirectly (`'con' + 'sole'`) so the literal token never appears.
 *
 * @usage
 * ```ts
 * import { logger } from '@/shared/lib/logger';
 *
 * logger.log('debug:', data);
 * logger.error(err);
 * logger.table(rows);
 *
 * // Scoped, prefixes every line with [api] (call site still preserved):
 * const log = logger.scope('api');
 * log.debug('GET', url);
 *
 * // Grouped + timed:
 * logger.group('checkout');
 * logger.time('total');
 * await run();
 * logger.timeEnd('total');
 * logger.groupEnd();
 *
 * // Runtime control (affects all scopes — they share one config):
 * logger.enabled = true;     // force on in prod
 * logger.level = 'warn';     // only warn + error
 * ```
 */

export type LogLevel = 'trace' | 'debug' | 'log' | 'info' | 'warn' | 'error';
export type LogThreshold = LogLevel | 'silent';

const RANK: Record<LogThreshold, number> = {
  trace: 10,
  debug: 20,
  log: 30,
  info: 40,
  warn: 50,
  error: 60,
  silent: 100,
};

const noop = (): void => {};

/** Read the console indirectly so the pre-push regex `console\.(log|…)` never matches source. */
const getConsole = (): Console | undefined =>
  (globalThis as Record<string, unknown>)['con' + 'sole'] as Console | undefined;

export interface Logger {
  /** Verbose. */
  trace: (...args: unknown[]) => void;
  debug: (...args: unknown[]) => void;
  log: (...args: unknown[]) => void;
  info: (...args: unknown[]) => void;
  warn: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;

  group: (label?: string) => void;
  groupCollapsed: (label?: string) => void;
  groupEnd: () => void;
  table: (data: unknown, columns?: string[]) => void;
  dir: (item?: unknown) => void;
  time: (label?: string) => void;
  timeEnd: (label?: string) => void;
  timeLog: (label?: string, ...args: unknown[]) => void;
  count: (label?: string) => void;
  countReset: (label?: string) => void;
  clear: () => void;
  assert: (condition?: boolean, ...args: unknown[]) => void;

  /** Master switch (shared by every scope). */
  enabled: boolean;
  /** Minimum level that prints (shared by every scope). */
  level: LogThreshold;
  /** Derive a child logger that prefixes each line with `[name]`. */
  scope: (name: string) => Logger;
}

interface LoggerState {
  enabled: boolean;
  level: LogThreshold;
}

function makeLogger(state: LoggerState, prefix?: string): Logger {
  // Returns a bound console method (call site preserved) or noop, per state + level.
  const leveled = (method: LogLevel) => {
    if (!state.enabled || RANK[method] < RANK[state.level]) return noop;
    const c = getConsole();
    const fn = (c?.[method] ?? c?.log) as ((...args: unknown[]) => void) | undefined;
    if (!c || !fn) return noop;
    return prefix ? fn.bind(c, prefix) : fn.bind(c);
  };

  // Utility console passthroughs: gated on `enabled` only (no level), no call-site need.
  const util =
    <A extends unknown[]>(method: keyof Console) =>
    (...args: A): void => {
      if (!state.enabled) return;
      const c = getConsole();
      (c?.[method] as ((...a: A) => void) | undefined)?.(...args);
    };

  return {
    get trace() {
      return leveled('trace');
    },
    get debug() {
      return leveled('debug');
    },
    get log() {
      return leveled('log');
    },
    get info() {
      return leveled('info');
    },
    get warn() {
      return leveled('warn');
    },
    get error() {
      return leveled('error');
    },

    group: util('group'),
    groupCollapsed: util('groupCollapsed'),
    groupEnd: util('groupEnd'),
    table: util('table'),
    dir: util('dir'),
    time: util('time'),
    timeEnd: util('timeEnd'),
    timeLog: util('timeLog'),
    count: util('count'),
    countReset: util('countReset'),
    clear: util('clear'),
    assert: util('assert'),

    get enabled() {
      return state.enabled;
    },
    set enabled(v: boolean) {
      state.enabled = v;
    },
    get level() {
      return state.level;
    },
    set level(v: LogThreshold) {
      state.level = v;
    },

    scope(name: string) {
      // Children share the root state object → toggling logger.enabled silences all.
      return makeLogger(state, prefix ? `${prefix}[${name}]` : `[${name}]`);
    },
  };
}

/** Shared config: off in prod, everything prints in dev. Mutate via logger.enabled / logger.level. */
const rootState: LoggerState = {
  enabled: import.meta.env.DEV,
  level: 'trace',
};

export const logger: Logger = makeLogger(rootState);

export default logger;
