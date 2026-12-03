import React, { useState } from 'react';
import { ArrowRight, Dumbbell, Moon, ShieldCheck, Sun, UserCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useThemeMode } from '../context/ThemeContext';
import { GlideReveal, ParallaxBanner } from '../components/Motion/ParallaxScroll';

export const LoginPage: React.FC = () => {
  const { signIn, signUpOwner, signInDemo, isDemoMode } = useAuth();
  const { mode: colorMode, toggleMode } = useThemeMode();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (mode === 'signin') {
        await signIn(email, password);
      } else {
        await signUpOwner(name || 'Gym Owner', email, password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', padding: '28px', maxWidth: 1180, margin: '0 auto' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 14 }}>
        <button
          type="button"
          className="btn btn-ghost"
          style={{ padding: '7px 14px', fontSize: 13 }}
          onClick={toggleMode}
          aria-label="Toggle dark mode"
        >
          {colorMode === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
          {colorMode === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>
      </div>
      <ParallaxBanner
        badge="APEX GYM OS · FIREBASE EDITION"
        title="Manage Every Branch, Trainer, Member & Asset."
        subtitle="Built for low-latency Firebase operations with real-time check-ins, equipment tracking, supply alerts, and facility care."
        imageUrl="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1600&q=80"
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
          gap: 24,
          marginTop: 28,
        }}
      >
        <GlideReveal delayMs={80}>
          <div className="card" style={{ padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ fontSize: 24, fontWeight: 800 }}>
                {mode === 'signin' ? 'Sign In to Workspace' : 'Create Owner Account'}
              </h2>
              <Dumbbell size={22} />
            </div>
            <p className="muted" style={{ marginTop: 6 }}>
              {isDemoMode
                ? 'Firebase keys not set — use Quick Demo Access or create a local owner session.'
                : 'Sign in with your Owner or Trainer Firebase credentials.'}
            </p>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 18 }}>
              {mode === 'signup' && (
                <input
                  className="input"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              )}
              <input
                className="input"
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <input
                className="input"
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              {error && <div style={{ color: '#ef4444', fontSize: 13 }}>{error}</div>}

              <button className="btn btn-primary" type="submit" disabled={busy}>
                {busy ? 'Please wait...' : mode === 'signin' ? 'Sign In' : 'Create Owner Account'}
                <ArrowRight size={16} />
              </button>
            </form>

            <button
              className="btn btn-ghost"
              style={{ marginTop: 12, width: '100%' }}
              onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
            >
              {mode === 'signin'
                ? 'Need a new Owner account? Sign up'
                : 'Already have an account? Sign in'}
            </button>
          </div>
        </GlideReveal>

        <GlideReveal delayMs={160}>
          <div className="card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 16 }}>
            <span className="badge badge-neutral" style={{ alignSelf: 'flex-start' }}>
              Instant Preview Access
            </span>
            <h2 style={{ fontSize: 24, fontWeight: 800 }}>Explore Role-Based Portals</h2>
            <p className="muted" style={{ margin: 0 }}>
              Jump straight into the pre-seeded multi-branch gym environment to test Owner and Trainer workflows.
            </p>

            <button
              className="btn btn-primary"
              style={{ justifyContent: 'space-between', padding: '14px 20px' }}
              onClick={() => signInDemo('owner')}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <ShieldCheck size={18} />
                Enter as Business Owner
              </span>
              <ArrowRight size={16} />
            </button>

            <button
              className="btn btn-ghost"
              style={{ justifyContent: 'space-between', padding: '14px 20px' }}
              onClick={() => signInDemo('trainer', 'tr-1', 'Marcus Vance')}
            >
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <UserCheck size={18} />
                Enter as Trainer (Marcus Vance)
              </span>
              <ArrowRight size={16} />
            </button>
          </div>
        </GlideReveal>
      </div>
    </div>
  );
};
