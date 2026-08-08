import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BrandMark } from '../components/brand/BrandMark.jsx';
import { Button } from '../components/ui/Button.jsx';
import { BrandIcon } from '../components/brand/BrandIcon.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { moneyShort } from '../lib/format.js';

const OPTIONS = [
  { id: 'personal', label: 'Personal subscriptions', sample: { name: 'Spotify', category: 'entertainment' as const } },
  { id: 'family',   label: 'Family account',         sample: { name: 'Netflix', category: 'entertainment' as const } },
  { id: 'business', label: 'Work tools / business spend', sample: { name: 'Slack', category: 'productivity' as const } },
];

export function OnboardingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selected, setSelected] = useState<string>('personal');
  const finish = () => navigate('/dashboard');
  const firstName = (user?.name || 'there').split(' ')[0];

  return (
    <div className="onboard">
      <div className="onboard-card">
        <div className="left">
          <BrandMark />
          <p className="welcome" style={{ marginTop: 12 }}>
            Welcome, <b>{firstName}</b>
          </p>
          <h1>What do you want<br />to manage?</h1>
          <div className="options">
            {OPTIONS.map(opt => (
              <button
                key={opt.id}
                className={selected === opt.id ? 'active' : ''}
                onClick={() => setSelected(opt.id)}
                type="button"
              >
                <span className="dot" />
                {opt.label}
              </button>
            ))}
          </div>
          <div className="actions">
            <Button variant="ghost" onClick={finish}>Skip</Button>
            <Button variant="primary" onClick={finish}>Next</Button>
          </div>
        </div>
        <div className="right">
          {OPTIONS.map(opt => (
            <div
              key={opt.id}
              className="preview-card"
              style={{ opacity: selected === opt.id ? 1 : 0.45, transform: selected === opt.id ? 'translateY(0)' : 'translateY(8px)' }}
            >
              <BrandIcon name={opt.sample.name} category={opt.sample.category} size={48} rounded={10} colored />
              <div className="meta">
                <small>Renews in 13 days</small>
                <b>{opt.sample.name} · {opt.label}</b>
              </div>
              <span className="chip muted" style={{ marginLeft: 'auto' }}>{moneyShort(15)}/mo</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
