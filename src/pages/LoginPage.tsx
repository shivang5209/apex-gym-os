import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Dumbbell,
  Moon,
  ShieldCheck,
  Sun,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useThemeMode } from '../context/ThemeContext';
import { GlideReveal, ParallaxBanner } from '../components/Motion/ParallaxScroll';
import { UserRole } from '../types/models';

export const LoginPage: React.FC = () => {
  const { signIn, signUpOwner } = useAuth();
  const { mode: colorMode, toggleMode } = useThemeMode();

  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSelectRole = (role: UserRole) => {
    setSelectedRole(role);
    setMode('signin');
    setError('');
  };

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
        badge="APEX GYM OS · PRODUCTION"
        title="Manage Every Branch, Trainer, Member & Asset."
        subtitle="Select your workspace portal below to sign in with your live Firebase credentials."
        imageUrl="https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1600&q=80"
      />

      {!selectedRole ? (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
            gap: 24,
            marginTop: 28,
          }}
        >
          <GlideReveal delayMs={60}>
            <div
              className="card"
              style={{
                padding: 30,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 20,
                height: '100%',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-ok">Full Control</span>
                  <ShieldCheck size={24} />
                </div>
                <h2 style={{ fontSize: 26, fontWeight: 800 }}>Business Owner</h2>
                <p className="muted" style={{ fontSize: 14, lineHeight: 1.6, margin: 0 }}>
                  Manage multiple gym branches, provision trainer accounts, oversee customer
                  memberships, track inventory & supplies, and monitor cleaning & maintenance.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                style={{ justifyContent: 'space-between', padding: '14px 20px' }}
                onClick={() => handleSelectRole('owner')}
              >
                <span>Continue as Business Owner</span>
                <ArrowRight size={17} />
              </button>
            </div>
          </GlideReveal>

          <GlideReveal delayMs={140}>
            <div
              className="card"
              style={{
                padding: 30,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 20,
                height: '100%',
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="badge badge-neutral">Coaching Portal</span>
                  <UserCheck size={24} />
                </div>
                <h2 style={{ fontSize: 26, fontWeight: 800 }}>Trainer</h2>
                <p className="muted" style={{ fontSize: 14, lineHeight: 1.6, margin: 0 }}>
                  View your assigned clients, log member & trainer visits, check equipment
                  in and out, monitor supplies, and report facility maintenance tasks.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-primary"
                style={{ justifyContent: 'space-between', padding: '14px 20px' }}
                onClick={() => handleSelectRole('trainer')}
              >
                <span>Continue as Trainer</span>
                <ArrowRight size={17} />
              </button>
            </div>
          </GlideReveal>
        </div>
      ) : (
        <div style={{ maxWidth: 500, margin: '28px auto 0' }}>
          <GlideReveal delayMs={40}>
            <div className="card" style={{ padding: 28 }}>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: '6px 12px', fontSize: 12, marginBottom: 16 }}
                onClick={() => setSelectedRole(null)}
              >
                <ArrowLeft size={14} /> Back to Portal Selection
              </button>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: 24, fontWeight: 800 }}>
                  {selectedRole === 'owner'
                    ? mode === 'signin'
                      ? 'Business Owner Sign In'
                      : 'Create Owner Account'
                    : 'Trainer Portal Sign In'}
                </h2>
                <Dumbbell size={22} />
              </div>

              <p className="muted" style={{ marginTop: 6 }}>
                {selectedRole === 'owner'
                  ? 'Sign in with your Business Owner email and password, or register a new Owner account.'
                  : 'Sign in with the Trainer credentials created by your Business Owner.'}
              </p>

              <form
                onSubmit={handleSubmit}
                style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 18 }}
              >
                {selectedRole === 'owner' && mode === 'signup' && (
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
                  {busy
                    ? 'Please wait...'
                    : mode === 'signup'
                    ? 'Create Owner Account'
                    : `Sign In as ${selectedRole === 'owner' ? 'Owner' : 'Trainer'}`}
                  <ArrowRight size={16} />
                </button>
              </form>

              {selectedRole === 'owner' && (
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ marginTop: 12, width: '100%' }}
                  onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
                >
                  {mode === 'signin'
                    ? 'Need a new Owner account? Sign up'
                    : 'Already have an account? Sign in'}
                </button>
              )}
            </div>
          </GlideReveal>
        </div>
      )}
    </div>
  );
};
