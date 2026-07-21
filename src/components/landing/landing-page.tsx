import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, Check, ChevronRight, ShieldCheck } from 'lucide-react';
import { useIntl } from 'react-intl';
import { LocaleToggle } from '@/app/i18n/locale-toggle';
import { AeryLogo } from '@/ui-elements/common/aery-logo';
import './landing-page.css';

const telemetry = [
  ['09:41:02', 'Anthropic', 'claude-3-7-sonnet', 'policy: clear'],
  ['09:41:04', 'OpenAI', 'gpt-4.1', 'privacy: clear'],
  ['09:41:08', 'Mistral', 'mistral-large', 'budget: clear'],
  ['09:41:11', 'Anthropic', 'claude-3-7-sonnet', 'policy: clear'],
];

function MonitorVisual() {
  const intl = useIntl();

  return (
    <div className="ledger-monitor" aria-label={intl.formatMessage({ defaultMessage: 'Aeryth live monitoring interface preview' })}>
      <div className="ledger-monitor__topline">
        <span>{intl.formatMessage({ defaultMessage: 'LIVE LEDGER' })}</span>
        <span className="ledger-signal"><i /> {intl.formatMessage({ defaultMessage: 'EVENTS FLOWING' })}</span>
      </div>
      <div className="ledger-monitor__metrics">
        <div><small>{intl.formatMessage({ defaultMessage: 'AI SPEND / MONTH' })}</small><strong>€12,480</strong><em>+4.2%</em></div>
        <div><small>{intl.formatMessage({ defaultMessage: 'POLICY COVERAGE' })}</small><strong>98.4%</strong><em>{intl.formatMessage({ defaultMessage: 'IN RANGE' })}</em></div>
        <div><small>{intl.formatMessage({ defaultMessage: 'ACTIVE MODELS' })}</small><strong>14</strong><em>{intl.formatMessage({ defaultMessage: 'GOVERNED' })}</em></div>
      </div>
      <div className="ledger-monitor__table" aria-hidden="true">
        <div className="ledger-monitor__head">
          <span>{intl.formatMessage({ defaultMessage: 'TIME' })}</span>
          <span>{intl.formatMessage({ defaultMessage: 'PROVIDER' })}</span>
          <span>{intl.formatMessage({ defaultMessage: 'MODEL' })}</span>
          <span>{intl.formatMessage({ defaultMessage: 'CHECK' })}</span>
        </div>
        {telemetry.map(([time, provider, model, check]) => (
          <div className="ledger-monitor__row" key={`${time}-${model}`}>
            <span>{time}</span><span>{provider}</span><span>{model}</span><span><Check size={13} /> {check}</span>
          </div>
        ))}
      </div>
      <div className="ledger-monitor__line" aria-hidden="true"><span /><span /><span /><span /><span /><span /><span /></div>
      <div className="ledger-monitor__caption">{intl.formatMessage({ defaultMessage: 'One factual record for every AI decision.' })}</div>
    </div>
  );
}

export function LandingPage() {
  const intl = useIntl();

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'auto';
    return () => { document.body.style.overflow = previousOverflow; };
  }, []);

  const capabilities = [
    [intl.formatMessage({ defaultMessage: 'SEE EVERY CALL' }), intl.formatMessage({ defaultMessage: 'Bring provider, model, team, cost and purpose into one readable system of record.' })],
    [intl.formatMessage({ defaultMessage: 'SET THE RULES' }), intl.formatMessage({ defaultMessage: 'Decide which models, data paths and spending thresholds are acceptable before usage happens.' })],
    [intl.formatMessage({ defaultMessage: 'PROVE THE CONTROLS' }), intl.formatMessage({ defaultMessage: 'Turn ongoing AI activity into defensible evidence for security, finance and privacy teams.' })],
  ];

  return (
    <main className="landing-ledger">
      <header className="landing-header">
        <Link className="landing-brand" to="/" aria-label={intl.formatMessage({ defaultMessage: 'Aeryth home' })}><AeryLogo size={34} /><span>AERYTH</span></Link>
        <nav aria-label={intl.formatMessage({ defaultMessage: 'Main navigation' })}>
          <a href="#system">{intl.formatMessage({ defaultMessage: 'SYSTEM' })}</a>
          <a href="#workflow">{intl.formatMessage({ defaultMessage: 'WORKFLOW' })}</a>
          <a href="#contact">{intl.formatMessage({ defaultMessage: 'CONTACT' })}</a>
        </nav>
        <div className="landing-header__actions"><LocaleToggle /><Link to="/login">{intl.formatMessage({ defaultMessage: 'SIGN IN' })}</Link><Link className="landing-button landing-button--small" to="/register">{intl.formatMessage({ defaultMessage: 'REQUEST ACCESS' })}<ArrowUpRight size={14} /></Link></div>
      </header>

      <section className="ledger-hero" aria-labelledby="ledger-hero-title">
        <div className="ledger-hero__copy">
          <p className="landing-kicker">{intl.formatMessage({ defaultMessage: 'AI GOVERNANCE / CONTINUOUSLY ACCOUNTED' })}</p>
          <h1 id="ledger-hero-title">{intl.formatMessage({ defaultMessage: 'A clear account of every AI decision.' })}</h1>
          <p className="ledger-hero__lede">{intl.formatMessage({ defaultMessage: 'Aeryth is the operating ledger for governed AI: visibility for every call, practical policy for every team, and evidence when it matters.' })}</p>
          <div className="ledger-hero__actions"><Link className="landing-button" to="/register">{intl.formatMessage({ defaultMessage: 'BUILD YOUR LEDGER' })}<ArrowUpRight size={16} /></Link><a className="landing-text-link" href="#system">{intl.formatMessage({ defaultMessage: 'EXPLORE THE SYSTEM' })}<ArrowDownRight size={16} /></a></div>
        </div>
        <MonitorVisual />
      </section>

      <section className="ledger-proof" aria-label={intl.formatMessage({ defaultMessage: 'Aeryth promise' })}>
        <p>{intl.formatMessage({ defaultMessage: 'AI moves quickly. Accountability should move with it.' })}</p>
        <div><span>{intl.formatMessage({ defaultMessage: 'VISIBLE' })}</span><span>{intl.formatMessage({ defaultMessage: 'GOVERNED' })}</span><span>{intl.formatMessage({ defaultMessage: 'DEFENSIBLE' })}</span></div>
      </section>

      <section className="ledger-system" id="system" aria-labelledby="system-heading">
        <div className="ledger-section-heading"><p className="landing-kicker">{intl.formatMessage({ defaultMessage: 'ONE OPERATING VIEW' })}</p><h2 id="system-heading">{intl.formatMessage({ defaultMessage: 'The work is already happening. Make it legible.' })}</h2></div>
        <div className="ledger-capabilities">
          {capabilities.map(([title, description], index) => <article key={title}><span>0{index + 1}</span><h3>{title}</h3><p>{description}</p><ArrowUpRight size={18} /></article>)}
        </div>
      </section>

      <section className="ledger-workflow" id="workflow" aria-labelledby="workflow-heading">
        <div className="ledger-workflow__intro"><p className="landing-kicker">{intl.formatMessage({ defaultMessage: 'A CONTROL LOOP, NOT A REPORT' })}</p><h2 id="workflow-heading">{intl.formatMessage({ defaultMessage: 'From a live request to a considered record.' })}</h2><p>{intl.formatMessage({ defaultMessage: 'Aeryth keeps the important context attached to the work: who used what, under which rule, at what cost, and with what outcome.' })}</p></div>
        <ol>
          <li><span>01</span><div><strong>{intl.formatMessage({ defaultMessage: 'OBSERVE' })}</strong><p>{intl.formatMessage({ defaultMessage: 'Collect usage and context across your AI estate.' })}</p></div><ChevronRight size={20} /></li>
          <li><span>02</span><div><strong>{intl.formatMessage({ defaultMessage: 'DECIDE' })}</strong><p>{intl.formatMessage({ defaultMessage: 'Apply policy where decisions are made, not after the fact.' })}</p></div><ChevronRight size={20} /></li>
          <li><span>03</span><div><strong>{intl.formatMessage({ defaultMessage: 'ACCOUNT' })}</strong><p>{intl.formatMessage({ defaultMessage: 'Retain a useful, reviewable record for the people responsible.' })}</p></div><ChevronRight size={20} /></li>
        </ol>
      </section>

      <section className="ledger-closing" id="contact" aria-labelledby="closing-heading">
        <ShieldCheck size={26} strokeWidth={1.5} />
        <p className="landing-kicker">{intl.formatMessage({ defaultMessage: 'MAKE AI OPERABLE' })}</p>
        <h2 id="closing-heading">{intl.formatMessage({ defaultMessage: 'A system of record for the systems changing your work.' })}</h2>
        <Link className="landing-button landing-button--inverse" to="/register">{intl.formatMessage({ defaultMessage: 'REQUEST ACCESS' })}<ArrowUpRight size={16} /></Link>
      </section>

      <footer className="landing-footer"><div><AeryLogo size={26} /><span>AERYTH</span></div><p>{intl.formatMessage({ defaultMessage: 'GOVERNED AI, CLEARLY ACCOUNTED.' })}</p><div><Link to="/login">{intl.formatMessage({ defaultMessage: 'SIGN IN' })}</Link><Link to="/register">{intl.formatMessage({ defaultMessage: 'REGISTER' })}</Link></div></footer>
    </main>
  );
}
