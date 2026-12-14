import { Dialog } from '@base-ui/react/dialog';
import { ArrowUpRight, Search, X, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useIntl } from 'react-intl';
import { Link, useNavigate } from 'react-router-dom';
import { surfaces } from '@/ui-elements/tokens';

const normalize = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

type Destination = { name: string; href: string; icon: LucideIcon };

export function SidebarSearch({ items, rowClassName, labelClassName }: {
  items: Destination[];
  rowClassName: string;
  labelClassName: string;
}) {
  const intl = useIntl();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const trigger = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const title = intl.formatMessage({ defaultMessage: 'Search pages' });
  const shortcut = /Mac/.test(navigator.userAgent) ? '⌘ K' : 'Ctrl K';
  const terms = normalize(query.trim()).split(/\s+/).filter(Boolean);
  const results = items.filter(({ name, href }) => terms.every((term) => normalize(`${name} ${href}`).includes(term)));

  function changeOpen(next: boolean) {
    setOpen(next);
    if (!next) setQuery('');
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.repeat || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      if (!open && document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      event.preventDefault();
      changeOpen(!open);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <Dialog.Root open={open} onOpenChange={changeOpen}>
      <Dialog.Trigger
        ref={trigger}
        className={`${rowClassName} w-full`}
        aria-label={title}
        title={title}
        aria-keyshortcuts="Meta+K Control+K"
      >
        <Search size={16} className="shrink-0" aria-hidden="true" />
        <span className={`${labelClassName} flex-1`}>{intl.formatMessage({ defaultMessage: 'Search' })}</span>
        <kbd className={`${labelClassName} shrink-0 rounded-sm border px-1 text-[10px] opacity-75`} aria-hidden="true">
          {shortcut}
        </kbd>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/35" />
        <Dialog.Popup
          initialFocus={input}
          finalFocus={trigger}
          className="fixed top-[min(14dvh,100px)] left-1/2 z-50 flex max-h-[75dvh] w-[min(480px,calc(100vw-24px))] -translate-x-1/2 flex-col border-2 shadow-xl"
          style={surfaces.field}
          onKeyDown={(event) => {
            if (event.nativeEvent.isComposing || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return;
            const links = Array.from(list.current?.querySelectorAll('a') ?? []);
            if (!links.length || (event.target !== input.current && !links.includes(event.target as HTMLAnchorElement))) return;
            event.preventDefault();
            const current = links.findIndex((link) => link === event.target);
            if (event.key === 'ArrowDown') (links[current + 1] ?? input.current)?.focus();
            else (current === -1 ? links.at(-1) : links[current - 1] ?? input.current)?.focus();
          }}
        >
          <Dialog.Title className="sr-only">{title}</Dialog.Title>
          <div className="flex shrink-0 items-center gap-2 border-b px-3 py-2">
            <Search size={17} className="shrink-0 text-[var(--brutalist-accent)]" aria-hidden="true" />
            <form className="min-w-0 flex-1" onSubmit={(event) => {
              event.preventDefault();
              if (!results[0]) return;
              navigate(results[0].href);
              changeOpen(false);
            }}>
              <input
                ref={input}
                aria-label={title}
                placeholder={intl.formatMessage({ defaultMessage: 'Search pages…' })}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                className="w-full min-w-0 border-0 bg-transparent text-[14px]"
              />
            </form>
            <Dialog.Close aria-label={intl.formatMessage({ defaultMessage: 'Close' })} className="grid size-9 shrink-0 place-items-center border-0 bg-transparent p-0 hover:bg-[var(--brutalist-grid)] hover:text-[var(--brutalist-fg)]">
              <X size={17} aria-hidden="true" />
            </Dialog.Close>
          </div>
          <ul ref={list} className="min-h-0 overflow-y-auto p-2">
            {results.map(({ name, href, icon: Icon }) => (
              <li key={href}>
                <Link
                  to={href}
                  onClick={() => changeOpen(false)}
                  className="flex min-h-[38px] items-center gap-2.5 rounded-sm border-0 px-3 text-[13px] hover:bg-[var(--brutalist-grid)] hover:text-[var(--brutalist-fg)] focus-visible:bg-[var(--brutalist-grid)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--brutalist-accent)]"
                >
                  <Icon size={16} className="shrink-0 text-[var(--brutalist-accent)]" aria-hidden="true" />
                  {name}
                  <ArrowUpRight size={14} className="ml-auto shrink-0 opacity-60" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
          {results.length === 0 && (
            <p role="status" className="px-4 pb-4 text-[12px] tracking-normal normal-case opacity-75">
              {intl.formatMessage({ defaultMessage: 'No matching pages.' })}
            </p>
          )}
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
