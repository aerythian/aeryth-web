import { motion, useReducedMotion } from 'motion/react';
import { ArrowDownRight, ArrowUpRight, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useIntl } from 'react-intl';
import { LocaleToggle } from '@/app/i18n/locale-toggle';
import { AeryLogo } from '@/ui-elements/common/aery-logo';
import './landing-page.css';

const reveal = {
  hidden: { opacity: 0, y: 22 },
  visible: { opacity: 1, y: 0 },
};

function GovernanceMap() {
  const intl = useIntl();
  const reduceMotion = useReducedMotion();
  const nodes = [
    { name: intl.formatMessage({ defaultMessage: 'INPUT' }), className: 'map-input' },
    { name: intl.formatMessage({ defaultMessage: 'POLICY' }), className: 'map-policy' },
    { name: intl.formatMessage({ defaultMessage: 'MODEL' }), className: 'map-model' },
    { name: intl.formatMessage({ defaultMessage: 'EVIDENCE' }), className: 'map-evidence' },
  ];

  return (
    <div className="governance-map" aria-label={intl.formatMessage({ defaultMessage: 'Aeryth governance map' })}>
      <div className="map-grid" aria-hidden="true">
        {Array.from({ length: 10 }, (_, index) => <i key={`vertical-${index}`} />)}
        {Array.from({ length: 5 }, (_, index) => <b key={`horizontal-${index}`} />)}
      </div>
      <div className="map-rulers" aria-hidden="true">
        <span>00</span><span>01</span><span>02</span><span>03</span><span>04</span><span>05</span>
      </div>
      <svg className="map-lines" viewBox="0 0 1000 560" preserveAspectRatio="none" aria-hidden="true">
        <motion.path
          d="M90,160 H410 V245 H590 V380 H910"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          initial={{ pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: reduceMotion ? 0 : 1.15, ease: 'easeInOut' }}
        />
        <motion.path
          d="M90,390 H300 V245 H590 V110 H910"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="8 8"
          initial={{ pathLength: 0, opacity: 0 }}
          whileInView={{ pathLength: 1, opacity: 0.55 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: reduceMotion ? 0 : 1.35, delay: 0.16, ease: 'easeInOut' }}
        />
      </svg>
      {nodes.map((node, index) => (
        <motion.div
          className={`map-node ${node.className}`}
          key={node.className}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.4 }}
          variants={reveal}
          transition={{ duration: reduceMotion ? 0 : 0.45, delay: index * 0.1 }}
        >
          <span className="map-node-index">0{index + 1}</span>
          <span>{node.name}</span>
        </motion.div>
      ))}
      <div className="map-caption"><span>{intl.formatMessage({ defaultMessage: 'POLICY PATH' })}</span><span>↗</span></div>
    </div>
  );
}

export function LandingPage() {
  const intl = useIntl();
  const reduceMotion = useReducedMotion();
  const [menuOpen, setMenuOpen] = useState(false);
  const nav = [
    { label: intl.formatMessage({ defaultMessage: 'SYSTEM' }), href: '#system' },
    { label: intl.formatMessage({ defaultMessage: 'METHOD' }), href: '#method' },
    { label: intl.formatMessage({ defaultMessage: 'OPERATE' }), href: '#operate' },
  ];
  const heroRail = [
    intl.formatMessage({ defaultMessage: 'EST. 2026' }),
    intl.formatMessage({ defaultMessage: 'AI GOVERNANCE' }),
    intl.formatMessage({ defaultMessage: 'FR / EU' }),
  ];
  const capabilities = [
    {
      number: '01',
      title: intl.formatMessage({ defaultMessage: 'Locate every decision.' }),
      text: intl.formatMessage({ defaultMessage: 'Trace prompts, models, people and policies through one working record.' }),
      className: 'capability-locate',
    },
    {
      number: '02',
      title: intl.formatMessage({ defaultMessage: 'Set the boundary.' }),
      text: intl.formatMessage({ defaultMessage: 'Turn governance intent into rules that are visible where work happens.' }),
      className: 'capability-boundary',
    },
    {
      number: '03',
      title: intl.formatMessage({ defaultMessage: 'Keep the proof.' }),
      text: intl.formatMessage({ defaultMessage: 'Build a living evidence trail, ready for the next question.' }),
      className: 'capability-proof',
    },
  ];

  const closeMenu = () => setMenuOpen(false);

  return (
    <main className="landing-shell">
      <header className="landing-nav">
        <Link to="/" className="landing-wordmark" aria-label={intl.formatMessage({ defaultMessage: 'Aeryth home' })}>
          <AeryLogo size={42} />
          <span>AERYTH</span>
        </Link>
        <nav className="landing-nav-links" aria-label={intl.formatMessage({ defaultMessage: 'Main navigation' })}>
          {nav.map((item) => <a href={item.href} key={item.href}>{item.label}</a>)}
        </nav>
        <div className="landing-nav-actions">
          <LocaleToggle />
          <Link to="/login" className="landing-login">{intl.formatMessage({ defaultMessage: 'LOG IN' })}</Link>
          <Link to="/register" className="landing-nav-cta">{intl.formatMessage({ defaultMessage: 'START NOW' })} <ArrowUpRight size={14} /></Link>
          <button className="landing-menu-toggle" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen} aria-label={intl.formatMessage({ defaultMessage: 'Toggle navigation menu' })}>
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {menuOpen && (
          <div className="landing-mobile-menu">
            {nav.map((item) => <a href={item.href} onClick={closeMenu} key={item.href}>{item.label}</a>)}
            <Link to="/login" onClick={closeMenu}>{intl.formatMessage({ defaultMessage: 'LOG IN' })}</Link>
            <Link to="/register" onClick={closeMenu}>{intl.formatMessage({ defaultMessage: 'START NOW' })}</Link>
          </div>
        )}
      </header>

      <section className="hero-panel" aria-labelledby="landing-title">
        <div className="hero-rail">{heroRail.map((label) => <span key={label}>{label}</span>)}</div>
        <motion.div
          className="hero-copy"
          initial="hidden"
          animate="visible"
          variants={reveal}
          transition={{ duration: reduceMotion ? 0 : 0.6, ease: 'easeOut' }}
        >
          <p className="hero-kicker">{intl.formatMessage({ defaultMessage: 'AN OPERATING SYSTEM FOR RESPONSIBLE AI' })}</p>
          <h1 id="landing-title">{intl.formatMessage({ defaultMessage: 'GOVERNANCE, GIVEN FORM.' })}</h1>
          <div className="hero-foot">
            <p>{intl.formatMessage({ defaultMessage: 'Aeryth makes AI activity legible—so teams can move quickly without leaving oversight behind.' })}</p>
            <div className="hero-actions">
              <Link to="/register" className="action-primary">{intl.formatMessage({ defaultMessage: 'BUILD YOUR RECORD' })} <ArrowUpRight size={17} /></Link>
              <a href="#system" className="action-secondary">{intl.formatMessage({ defaultMessage: 'SEE THE SYSTEM' })} <ArrowDownRight size={17} /></a>
            </div>
          </div>
        </motion.div>
        <div className="hero-monolith" aria-hidden="true"><span>A</span><span>—</span><span>01</span></div>
      </section>

      <section className="manifesto-panel" id="system">
        <div className="section-margin-note">{intl.formatMessage({ defaultMessage: 'A SINGLE SOURCE OF OPERATIONAL TRUTH' })}</div>
        <motion.div
          className="manifesto-copy"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.35 }}
          variants={reveal}
          transition={{ duration: reduceMotion ? 0 : 0.65 }}
        >
          <p className="display-copy">{intl.formatMessage({ defaultMessage: 'AI governance is not a report you finish. It is a structure you operate.' })}</p>
          <p className="body-copy">{intl.formatMessage({ defaultMessage: 'Aeryth turns scattered activity into a coherent field: every use case, policy and decision has a place, an owner and an accountable history.' })}</p>
        </motion.div>
        <div className="manifesto-index" aria-hidden="true">01 / 03</div>
      </section>

      <section className="map-section" id="method">
        <div className="section-header"><span>{intl.formatMessage({ defaultMessage: 'THE WORKING MAP' })}</span><span>{intl.formatMessage({ defaultMessage: 'FROM INPUT TO EVIDENCE' })}</span></div>
        <GovernanceMap />
      </section>

      <section className="capabilities-section">
        <div className="capabilities-intro">
          <span>{intl.formatMessage({ defaultMessage: 'AERYTH IN PRACTICE' })}</span>
          <h2>{intl.formatMessage({ defaultMessage: 'A CLEARER WAY TO HOLD COMPLEXITY.' })}</h2>
        </div>
        <div className="capability-grid">
          {capabilities.map((capability, index) => (
            <motion.article
              key={capability.number}
              className={`capability ${capability.className}`}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.24 }}
              variants={reveal}
              transition={{ duration: reduceMotion ? 0 : 0.5, delay: index * 0.08 }}
            >
              <span className="capability-number">{capability.number}</span>
              <div className="capability-mark" aria-hidden="true"><i /><i /><i /></div>
              <h3>{capability.title}</h3>
              <p>{capability.text}</p>
              <span className="capability-arrow" aria-hidden="true">↗</span>
            </motion.article>
          ))}
        </div>
      </section>

      <section className="operating-section" id="operate">
        <div className="operating-side"><span>03 / 03</span><span>{intl.formatMessage({ defaultMessage: 'OPERATE' })}</span></div>
        <div className="operating-copy">
          <motion.p
            className="operating-statement"
            initial={{ opacity: 0.15 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: reduceMotion ? 0 : 0.8 }}
          >{intl.formatMessage({ defaultMessage: 'Make your AI program defensible without making it slow.' })}</motion.p>
          <p>{intl.formatMessage({ defaultMessage: 'Design the controls once. Put them in the flow. Let the evidence accumulate as work moves.' })}</p>
          <Link to="/register" className="action-primary">{intl.formatMessage({ defaultMessage: 'START WITH AERYTH' })} <ArrowUpRight size={17} /></Link>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="footer-mark"><AeryLogo size={48} /><span>AERYTH</span></div>
        <p>{intl.formatMessage({ defaultMessage: 'CLARITY FOR EVERY AI DECISION.' })}</p>
        <div className="footer-links">
          <Link to="/login">{intl.formatMessage({ defaultMessage: 'LOG IN' })}</Link>
          <Link to="/register">{intl.formatMessage({ defaultMessage: 'CREATE ACCOUNT' })}</Link>
          <a href="#landing-title">{intl.formatMessage({ defaultMessage: 'BACK TO TOP' })}</a>
        </div>
      </footer>
    </main>
  );
}
