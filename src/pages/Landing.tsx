import { useState, useEffect } from 'react';
import { ArrowRight, Check, CalendarDays, Bell, Shield, Send } from 'lucide-react';
import { Button } from '../components/ui/Button.jsx';
import { BrandMark } from '../components/brand/BrandMark.jsx';
import { BrandIcon } from '../components/brand/BrandIcon.jsx';
import { ThemeSwitch } from '../components/layout/ThemeSwitch.jsx';

interface Props {
  go: (route: string) => void;
}

const FLOATERS = [
  { name: 'Spotify',    category: 'entertainment', price: 10.99, date: 'Renews Oct 4' },
  { name: 'Notion',     category: 'productivity',  price: 96.00, date: 'Renews in 24 days' },
  { name: 'Figma',      category: 'productivity',  price: 15.00, date: 'Renews in 4 days' },
  { name: 'Netflix',    category: 'entertainment', price: 17.99, date: 'Renews in 11 days' },
  { name: 'GitHub',     category: 'productivity',  price: 4.00,  date: 'Renews in 28 days' },
  { name: 'LinkedIn',   category: 'productivity',  price: 239.88, date: 'Renews in 45 days' },
  { name: 'YouTube Premium', category: 'entertainment', price: 13.99, date: 'Renews in 2 days' },
];

export function LandingPage({ go }: Props) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div className="landing">
      <nav className={`nav ${scrolled ? 'scrolled' : ''}`}>
        <BrandMark />
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#how">How it works</a>
          <a href="#preview">Preview</a>
        </div>
        <div className="nav-actions">
          <ThemeSwitch />
          <button className="btn ghost size-sm" onClick={() => go('login')}>Log in</button>
          <Button variant="primary" size="sm" onClick={() => go('signup')}>
            Start for free <ArrowRight size={14} />
          </Button>
        </div>
      </nav>

      <section className="hero">
        <div className="rise">
          <div className="badges">
            <span className="chip"><Check size={10} /> Free signup</span>
            <span className="chip"><Check size={10} /> Demo dashboard</span>
            <span className="chip"><Check size={10} /> Cancel anytime</span>
          </div>
          <h1>
            Track your <span className="accent">subscriptions.</span>
            <br />
            Calm your money.
          </h1>
          <p>
            SubDub puts every recurring payment in one quiet, clear view — so you can see what's renewing, cancel what's wasteful, and keep what you actually use.
          </p>
          <div className="cta-row">
            <Button variant="primary" size="lg" onClick={() => go('signup')}>
              Start tracking free <ArrowRight size={16} />
            </Button>
            <Button variant="secondary" size="lg" onClick={() => go('login')}>See a demo</Button>
          </div>
          <small className="caption">No credit card required · 2 minutes to set up</small>
        </div>

        <div className="hero-art" aria-hidden="true">
          {FLOATERS.map((f, i) => (
            <div className={`floater f${i + 1}`} key={f.name} style={{ animationDelay: `${i * 0.25}s` }}>
              <BrandIcon name={f.name} category={f.category} size={28} rounded={6} colored />
              <div>
                <b>{f.name}</b>
                <span className="date">{f.date}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="section" id="features">
        <div className="section-head">
          <span className="kicker">Features</span>
          <h2>Less spreadsheet, more clarity.</h2>
          <p>Six small habits that quietly pay for themselves in the first month.</p>
        </div>
        <BentoFeatures />
      </section>

      <section className="preview-band" id="preview">
        <div className="section">
          <div className="section-head">
            <span className="kicker">The whole picture</span>
            <h2>Your subscriptions, finally in focus.</h2>
            <p>Designed for clarity. Built for people who hate spreadsheets.</p>
          </div>
          <div className="browser">
            <div className="browser-bar">
              <span className="dot" /><span className="dot" /><span className="dot" />
              <span className="url">app.subdub.co/dashboard</span>
            </div>
            <div className="preview-body">
              <div className="preview-tile">
                <h4>Total monthly</h4>
                <div className="v">$158.97</div>
                <p className="muted" style={{ fontSize: 11, marginTop: 4 }}>+12% vs. last month</p>
                <div style={{ marginTop: 12, display: 'flex', alignItems: 'flex-end', gap: 6, height: 60 }}>
                  {[40, 52, 48, 64, 58, 88].map((h, i) => (
                    <div key={i} style={{ width: '100%', height: `${h}%`, borderRadius: 3, background: i === 5 ? 'var(--brand-500)' : 'var(--brand-200)' }} />
                  ))}
                </div>
              </div>
              <div className="preview-tile">
                <h4>Upcoming</h4>
                <div className="v" style={{ fontSize: 18 }}>Figma · in 4 days</div>
                <p className="muted" style={{ fontSize: 11, marginTop: 4 }}>$15 · Pro plan</p>
                <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {[
                    { name: 'Spotify', price: 10.99, color: '#f4a3c4' },
                    { name: 'Netflix', price: 17.99, color: '#f4a3a3' },
                    { name: 'GitHub',  price: 4.00,  color: '#a4c4ec' },
                  ].map(s => (
                    <div key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12 }}>
                      <span style={{ width: 8, height: 8, borderRadius: 99, background: s.color }} />
                      <b style={{ flex: 1 }}>{s.name}</b>
                      <span className="muted">${s.price}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section" id="how">
        <div className="section-head">
          <span className="kicker">How it works</span>
          <h2>Two minutes to a calmer month.</h2>
          <p>Three steps. No card. No spreadsheet wrangling.</p>
        </div>
        <div className="steps">
          <Step n="01" title="Add what you pay for" text="Either type them in one-by-one, or connect Gmail and let SubDub detect them from receipts." />
          <Step n="02" title="See your monthly rhythm" text="SubDub normalises everything to a monthly number — even yearly bills." />
          <Step n="03" title="Get reminded before renewals" text="We email you 7, 5, 2 and 1 days before anything renews. Cancel in time, or let it ride." />
        </div>
      </section>

      <section className="cta-section">
        <span className="kicker" style={{ color: 'var(--brand-400)' }}>Ready when you are</span>
        <h2>Make room for what matters.</h2>
        <p>Cancel the forgotten ones. Keep the ones you love. Two minutes.</p>
        <Button variant="lite" size="lg" onClick={() => go('signup')}>
          Start tracking free <ArrowRight size={16} />
        </Button>
      </section>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <BrandMark size="sm" />
          <div className="links">
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a onClick={() => go('login')} role="button">Log in</a>
          </div>
          <small>© {new Date().getFullYear()} SubDub. Built for clarity.</small>
        </div>
      </footer>
    </div>
  );
}

function Step({ n, title, text }: { n: string; title: string; text: string }) {
  return (
    <div className="step">
      <div className="num">{n}</div>
      <div>
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
    </div>
  );
}

interface FeatureGraphicProps {
  accent: string;
  title: string;
  text: string;
  visual: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

function FeatureGraphic({ accent, title, text, visual, size = 'md' }: FeatureGraphicProps) {
  return (
    <div className={`feature feature-${size}`}>
      <div className="feature-art" style={{ background: `linear-gradient(135deg, ${accent}1a 0%, ${accent}06 100%)` }}>
        {visual}
      </div>
      <h3>{title}</h3>
      <p>{text}</p>
    </div>
  );
}

function RenewalGraphic() {
  const items = [
    { name: 'Spotify', date: 'tomorrow', category: 'entertainment' },
    { name: 'Figma',   date: 'in 4 days', category: 'productivity' },
    { name: 'Notion',  date: 'May 12', category: 'productivity' },
  ];
  return (
    <div className="feature-graphic renewals">
      {items.map((it, i) => (
        <div className="fg-row" key={it.name} style={{ animationDelay: `${i * 0.1}s` }}>
          <BrandIcon name={it.name} category={it.category} size={20} colored rounded={10} />
          <span className="fg-row-name">{it.name}</span>
          <span className="fg-row-date">{it.date}</span>
        </div>
      ))}
    </div>
  );
}

function TotalsGraphic() {
  return (
    <div className="feature-graphic totals">
      <div className="fg-stat">
        <small>MONTHLY</small>
        <b>$158.97</b>
      </div>
      <svg className="fg-bars" viewBox="0 0 120 40">
        <rect x="0"   y="20" width="14" height="20" rx="2" fill="var(--cat-pink)" />
        <rect x="20"  y="12" width="14" height="28" rx="2" fill="var(--cat-purple)" />
        <rect x="40"  y="18" width="14" height="22" rx="2" fill="var(--cat-blue)" />
        <rect x="60"  y="8"  width="14" height="32" rx="2" fill="var(--cat-mint)" />
        <rect x="80"  y="14" width="14" height="26" rx="2" fill="var(--cat-amber)" />
        <rect x="100" y="4"  width="14" height="36" rx="2" fill="var(--cat-coral)" />
      </svg>
    </div>
  );
}

function ReminderGraphic() {
  return (
    <div className="feature-graphic reminders">
      <div className="fg-mail">
        <div className="fg-mail-strip" />
        <div className="fg-mail-row" />
        <div className="fg-mail-row short" />
        <div className="fg-mail-pill" />
        <div className="fg-mail-cta" />
      </div>
      <div className="fg-badge fg-badge-1"><Bell size={12} /> 2 days</div>
      <div className="fg-badge fg-badge-2"><CalendarDays size={12} /> Weekly</div>
    </div>
  );
}

function GmailGraphic() {
  return (
    <div className="feature-graphic gmail">
      <div className="fg-gmail-icon">
        <Send size={20} />
      </div>
      <div className="fg-gmail-lines">
        <div className="fg-gmail-line" />
        <div className="fg-gmail-line" style={{ width: '70%' }} />
        <div className="fg-gmail-line" style={{ width: '85%' }} />
        <div className="fg-gmail-line" style={{ width: '50%' }} />
      </div>
      <div className="fg-gmail-chips">
        <span className="fg-gmail-chip fg-pulse" />
        <span className="fg-gmail-chip fg-pulse" style={{ animationDelay: '0.4s' }} />
        <span className="fg-gmail-chip fg-pulse" style={{ animationDelay: '0.8s' }} />
      </div>
    </div>
  );
}

function TrendsGraphic() {
  return (
    <div className="feature-graphic trends">
      <svg viewBox="0 0 120 60" preserveAspectRatio="none">
        <defs>
          <linearGradient id="trendGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--cat-amber)" stopOpacity="0.45" />
            <stop offset="100%" stopColor="var(--cat-amber)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 50 L20 42 L40 35 L60 28 L80 18 L100 14 L120 8" fill="none" stroke="var(--cat-amber)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M0 50 L20 42 L40 35 L60 28 L80 18 L100 14 L120 8 L120 60 L0 60 Z" fill="url(#trendGrad)" />
        <circle cx="120" cy="8" r="3" fill="var(--cat-amber)" />
      </svg>
    </div>
  );
}

function PrivacyGraphic() {
  return (
    <div className="feature-graphic privacy">
      <div className="fg-shield">
        <Shield size={22} />
      </div>
      <div className="fg-lock-rows">
        <span className="fg-lock-row" />
        <span className="fg-lock-row" style={{ width: '70%' }} />
        <span className="fg-lock-row" style={{ width: '85%' }} />
        <span className="fg-lock-row" style={{ width: '60%' }} />
      </div>
    </div>
  );
}

function BentoFeatures() {
  // Six features in a single bento rectangle, two rows
  return (
    <div className="bento">
      <div className="bento-tile bento-xl" data-cell="1-1">
        <FeatureGraphic
          accent="var(--cat-pink)"
          title="See every renewal"
          text="Every recurring charge, lined up in date order — Spotify tomorrow, Figma in 4 days, Notion next month."
          visual={<RenewalGraphic />}
          size="xl"
        />
      </div>
      <div className="bento-tile" data-cell="1-2">
        <FeatureGraphic
          accent="var(--cat-purple)"
          title="Honest totals"
          text="Daily, weekly, monthly or yearly — normalised to one monthly number per service."
          visual={<TotalsGraphic />}
        />
      </div>
      <div className="bento-tile" data-cell="1-3">
        <FeatureGraphic
          accent="var(--cat-blue)"
          title="Quiet reminders"
          text="Email 7, 5, 2 and 1 days before anything renews. Plus a Monday digest."
          visual={<ReminderGraphic />}
        />
      </div>
      <div className="bento-tile" data-cell="2-1">
        <FeatureGraphic
          accent="var(--cat-mint)"
          title="Import from Gmail"
          text="One-tap connect. We scan receipts and renewals in the background and suggest subscriptions to add."
          visual={<GmailGraphic />}
        />
      </div>
      <div className="bento-tile" data-cell="2-2">
        <FeatureGraphic
          accent="var(--cat-amber)"
          title="Trends & insights"
          text="Six months of spending in one chart. Spot the categories quietly creeping up so you can act on it."
          visual={<TrendsGraphic />}
        />
      </div>
      <div className="bento-tile bento-xl" data-cell="2-3">
        <FeatureGraphic
          accent="var(--cat-coral)"
          title="Private by default"
          text="Your data is yours. We never sell, share, or analyse your spending. Encrypted at rest, end-to-end secure."
          visual={<PrivacyGraphic />}
          size="xl"
        />
      </div>
    </div>
  );
}
