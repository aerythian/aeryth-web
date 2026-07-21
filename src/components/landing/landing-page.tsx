import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, Check, ChevronRight, Menu, X } from 'lucide-react';
import { useIntl } from 'react-intl';
import { LocaleToggle } from '@/app/i18n/locale-toggle';
import { AeryLogo } from '@/ui-elements/common/aery-logo';
import './landing-page.css';

type Event = { id: string; source: string; action: string; state: 'verified' | 'review' | 'contained' };
const EVENT_COUNT = 4;

export function LandingPage() {
  const intl = useIntl();
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeEvent, setActiveEvent] = useState(0);
  const [frame, setFrame] = useState(0);
  const events: Event[] = [
    {
      id: 'evt_7A91',
      source: 'research-assistant',
      action: intl.formatMessage({ defaultMessage: 'PII removed before dispatch' }),
      state: 'contained',
    },
    {
      id: 'evt_7A90',
      source: 'support-copilot',
      action: intl.formatMessage({ defaultMessage: 'Policy passed' }),
      state: 'verified',
    },
    {
      id: 'evt_7A8F',
      source: 'internal-search',
      action: intl.formatMessage({ defaultMessage: 'Retention rule applied' }),
      state: 'verified',
    },
    {
      id: 'evt_7A8E',
      source: 'sales-desk',
      action: intl.formatMessage({ defaultMessage: 'Operator review requested' }),
      state: 'review',
    },
  ];

  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion) return;
    const timer = window.setInterval(() => {
      setFrame((current) => current + 1);
      setActiveEvent((current) => (current + 1) % EVENT_COUNT);
    }, 3600);
    return () => window.clearInterval(timer);
  }, []);

  const navItems = [
    { href: '#system', label: intl.formatMessage({ defaultMessage: 'System' }) },
    { href: '#governance', label: intl.formatMessage({ defaultMessage: 'Governance' }) },
    { href: '#enterprise', label: intl.formatMessage({ defaultMessage: 'Enterprise' }) },
  ];

  return (
    <main className="landing-shell">
      <header className="landing-nav">
        <Link className="landing-wordmark" to="/" aria-label={intl.formatMessage({ defaultMessage: 'Aeryth home' })}>
          <AeryLogo size={30} />
          <span>AERYTH</span>
        </Link>
        <nav className="landing-nav-links" aria-label={intl.formatMessage({ defaultMessage: 'Primary navigation' })}>
          {navItems.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="landing-nav-actions">
          <LocaleToggle />
          <Link className="landing-login" to="/login">
            {intl.formatMessage({ defaultMessage: 'Log in' })}
          </Link>
          <Link className="landing-button landing-button--inverse" to="/register">
            {intl.formatMessage({ defaultMessage: 'Request access' })} <ArrowUpRight size={14} />
          </Link>
          <button
            className="landing-menu"
            type="button"
            aria-label={intl.formatMessage({ defaultMessage: 'Toggle navigation' })}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {menuOpen && (
          <div className="landing-mobile-nav">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>
                {item.label}
              </a>
            ))}
          </div>
        )}
      </header>

      <section className="landing-hero" aria-labelledby="landing-title">
        <div className="landing-hero-copy">
          <p className="landing-kicker">
            <span className="landing-pulse" /> {intl.formatMessage({ defaultMessage: 'AI GOVERNANCE / ONLINE' })}
          </p>
          <h1 id="landing-title">
            {intl.formatMessage({ defaultMessage: 'Give every AI decision a place to answer.' })}
          </h1>
          <p className="landing-intro">
            {intl.formatMessage({
              defaultMessage:
                'Aeryth is the operating layer for teams that need AI use to remain observable, governable, and ready to explain.',
            })}
          </p>
          <div className="landing-hero-actions">
            <Link className="landing-button landing-button--inverse" to="/register">
              {intl.formatMessage({ defaultMessage: 'Build your control room' })} <ArrowUpRight size={15} />
            </Link>
            <a className="landing-button landing-button--quiet" href="#system">
              {intl.formatMessage({ defaultMessage: 'See the system' })} <ArrowDownRight size={15} />
            </a>
          </div>
        </div>
        <div className="landing-hero-index" aria-label={intl.formatMessage({ defaultMessage: 'Aeryth system index' })}>
          <span>01</span>
          <span>{intl.formatMessage({ defaultMessage: 'OBSERVE' })}</span>
          <span>{intl.formatMessage({ defaultMessage: 'GOVERN' })}</span>
          <span>{intl.formatMessage({ defaultMessage: 'EXPLAIN' })}</span>
        </div>
      </section>

      <section id="system" className="landing-demo-section" aria-labelledby="system-title">
        <div className="landing-section-heading">
          <p className="landing-kicker">{intl.formatMessage({ defaultMessage: 'THE AERYTH SYSTEM' })}</p>
          <h2 id="system-title">{intl.formatMessage({ defaultMessage: 'A live record of what your AI is doing.' })}</h2>
          <p>
            {intl.formatMessage({
              defaultMessage:
                'Not another dashboard of isolated scores. Aeryth connects traffic, policy, people, and decisions into one operational record.',
            })}
          </p>
        </div>
        <div
          className="control-room"
          aria-label={intl.formatMessage({ defaultMessage: 'Illustrated Aeryth monitoring console' })}
        >
          <div className="control-room-bar">
            <span>{intl.formatMessage({ defaultMessage: 'AERYTH / LIVE OPERATIONS' })}</span>
            <span className="control-room-clock">
              {intl.formatMessage({ defaultMessage: '14:2{frame}:08 UTC' }, { frame: frame % 10 })}
            </span>
            <span>{intl.formatMessage({ defaultMessage: 'ORG_482' })}</span>
          </div>
          <div className="control-room-main">
            <div className="control-room-rail">
              <span>{intl.formatMessage({ defaultMessage: 'LIVE' })}</span>
              <span>{intl.formatMessage({ defaultMessage: 'FLOW' })}</span>
              <span>{intl.formatMessage({ defaultMessage: 'RULES' })}</span>
              <span>{intl.formatMessage({ defaultMessage: 'PEOPLE' })}</span>
            </div>
            <div className="control-room-stream">
              <div className="stream-title">
                <span>{intl.formatMessage({ defaultMessage: 'Decision stream' })}</span>
                <span>{intl.formatMessage({ defaultMessage: '4 events' })}</span>
              </div>
              {events.map((event, index) => (
                <button
                  key={event.id}
                  type="button"
                  className={`stream-event ${index === activeEvent ? 'is-active' : ''}`}
                  onClick={() => setActiveEvent(index)}
                >
                  <span className="event-mark">{index === activeEvent ? '>' : '·'}</span>
                  <span>{event.id}</span>
                  <strong>{event.source}</strong>
                  <span>{event.action}</span>
                </button>
              ))}
            </div>
            <div className="control-room-inspector">
              <span className="inspector-label">{intl.formatMessage({ defaultMessage: 'Active decision' })}</span>
              <strong>{events[activeEvent].source}</strong>
              <dl>
                <div>
                  <dt>{intl.formatMessage({ defaultMessage: 'Status' })}</dt>
                  <dd>{events[activeEvent].state}</dd>
                </div>
                <div>
                  <dt>{intl.formatMessage({ defaultMessage: 'Policy' })}</dt>
                  <dd>{intl.formatMessage({ defaultMessage: 'PII/EXTERNAL-04' })}</dd>
                </div>
                <div>
                  <dt>{intl.formatMessage({ defaultMessage: 'Owner' })}</dt>
                  <dd>{intl.formatMessage({ defaultMessage: 'Privacy operations' })}</dd>
                </div>
                <div>
                  <dt>{intl.formatMessage({ defaultMessage: 'Evidence' })}</dt>
                  <dd>{intl.formatMessage({ defaultMessage: '14 linked signals' })}</dd>
                </div>
              </dl>
              <button type="button">
                {intl.formatMessage({ defaultMessage: 'Open decision record' })} <ChevronRight size={14} />
              </button>
            </div>
          </div>
          <div className="control-room-summary">
            <span>
              {intl.formatMessage({ defaultMessage: 'Policy coverage' })}
              <strong>98.4%</strong>
            </span>
            <span>
              {intl.formatMessage({ defaultMessage: 'Human reviews' })}
              <strong>03</strong>
            </span>
            <span>
              {intl.formatMessage({ defaultMessage: 'Unresolved decisions' })}
              <strong>00</strong>
            </span>
          </div>
        </div>
      </section>

      <section
        className="landing-capabilities"
        aria-label={intl.formatMessage({ defaultMessage: 'Aeryth capabilities' })}
      >
        {[
          [
            intl.formatMessage({ defaultMessage: 'Observe the full path.' }),
            intl.formatMessage({
              defaultMessage:
                'Capture AI activity across models, workspaces, and teams without turning governance into a reporting ritual.',
            }),
          ],
          [
            intl.formatMessage({ defaultMessage: 'Set the line in advance.' }),
            intl.formatMessage({
              defaultMessage:
                'Express data, model, and workflow boundaries in policies people can inspect and improve together.',
            }),
          ],
          [
            intl.formatMessage({ defaultMessage: 'Show your work.' }),
            intl.formatMessage({
              defaultMessage:
                'Turn every intervention into a traceable decision record for operations, compliance, and leadership.',
            }),
          ],
        ].map(([title, description], index) => (
          <article className="capability" key={title}>
            <span>0{index + 1}</span>
            <h3>{title}</h3>
            <p>{description}</p>
            <ArrowDownRight size={22} />
          </article>
        ))}
      </section>

      <section id="governance" className="landing-governance" aria-labelledby="governance-title">
        <div className="governance-title">
          <p className="landing-kicker">{intl.formatMessage({ defaultMessage: 'GOVERNANCE AS A SEQUENCE' })}</p>
          <h2 id="governance-title">
            {intl.formatMessage({ defaultMessage: 'Control does not begin after the incident.' })}
          </h2>
        </div>
        <ol className="governance-flow">
          {[
            [
              intl.formatMessage({ defaultMessage: '01 / Map' }),
              intl.formatMessage({ defaultMessage: 'Know which models, people, and systems can act.' }),
            ],
            [
              intl.formatMessage({ defaultMessage: '02 / Set' }),
              intl.formatMessage({ defaultMessage: 'Attach operating rules where a decision is made.' }),
            ],
            [
              intl.formatMessage({ defaultMessage: '03 / Watch' }),
              intl.formatMessage({ defaultMessage: 'See the events that matter in their real context.' }),
            ],
            [
              intl.formatMessage({ defaultMessage: '04 / Account' }),
              intl.formatMessage({ defaultMessage: 'Keep evidence ready before anyone asks for it.' }),
            ],
          ].map(([number, body]) => (
            <li key={number}>
              <span>{number}</span>
              <p>{body}</p>
              <Check size={17} />
            </li>
          ))}
        </ol>
      </section>

      <section id="enterprise" className="landing-proof" aria-labelledby="proof-title">
        <div>
          <p className="landing-kicker">{intl.formatMessage({ defaultMessage: 'BUILT FOR REAL OPERATIONS' })}</p>
          <h2 id="proof-title">
            {intl.formatMessage({ defaultMessage: 'A common record for the teams AI brings together.' })}
          </h2>
        </div>
        <div className="proof-list">
          <p>
            <span>{intl.formatMessage({ defaultMessage: 'PRIVACY' })}</span>
            {intl.formatMessage({ defaultMessage: 'Make sensitive data handling visible without slowing the work.' })}
          </p>
          <p>
            <span>{intl.formatMessage({ defaultMessage: 'SECURITY' })}</span>
            {intl.formatMessage({
              defaultMessage: 'Maintain a defensible trail across identities, tools, and model traffic.',
            })}
          </p>
          <p>
            <span>{intl.formatMessage({ defaultMessage: 'OPERATIONS' })}</span>
            {intl.formatMessage({ defaultMessage: 'Give operators a clear view of what needs attention now.' })}
          </p>
        </div>
      </section>

      <section className="landing-action" aria-labelledby="action-title">
        <p className="landing-kicker">{intl.formatMessage({ defaultMessage: 'MAKE AI OPERABLE' })}</p>
        <h2 id="action-title">
          {intl.formatMessage({ defaultMessage: 'Your AI estate should be able to explain itself.' })}
        </h2>
        <Link className="landing-button landing-button--inverse" to="/register">
          {intl.formatMessage({ defaultMessage: 'Request access' })} <ArrowUpRight size={16} />
        </Link>
      </section>

      <footer className="landing-footer">
        <div className="landing-wordmark">
          <AeryLogo size={24} />
          <span>AERYTH</span>
        </div>
        <span>{intl.formatMessage({ defaultMessage: 'AI GOVERNANCE / EUROPE' })}</span>
        <div>
          <Link to="/login">{intl.formatMessage({ defaultMessage: 'Log in' })}</Link>
          <Link to="/register">{intl.formatMessage({ defaultMessage: 'Request access' })}</Link>
        </div>
      </footer>
    </main>
  );
}
