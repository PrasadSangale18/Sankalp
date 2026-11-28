import { useState, useEffect } from 'react';
import { supabase, hasSupabase } from '../utils/supabaseClient';
import type { User } from '../types';
import { PillarUniverse } from './PillarUniverse';
import { SankalpLogo } from './LifeOSLogo';
import './LoginScreen.css';
import { 
  Lock, 
  Mail, 
  User as UserIcon, 
  Eye, 
  EyeOff, 
  ArrowRight, 
  Loader2, 
  AlertCircle, 
  CheckCircle2, 
  ShieldCheck,
  Compass,
  ArrowLeft,
  Zap
} from 'lucide-react';

interface LoginScreenProps {
  onSuccess: (user: User) => void;
}

type AuthMode = 'signin' | 'signup' | 'forgot' | 'magic';

const PILLAR_DESCRIPTIONS: Record<string, { title: string; subtitle: string; color: string }> = {
  physical: { title: 'Physical', subtitle: 'The Foundation — vitality, endurance, recovery', color: '#10B981' },
  mental: { title: 'Mental', subtitle: 'The Operating System — clarity, cognition, focus', color: '#3B82F6' },
  financial: { title: 'Financial', subtitle: 'The Amplifier — resources, stewardship, autonomy', color: '#F59E0B' },
  spiritual: { title: 'Spiritual', subtitle: 'The Compass — purpose, presence, principles', color: '#A855F7' },
  relational: { title: 'Relational', subtitle: 'The Support Structure — connection, community, empathy', color: '#F43F5E' },
};

export const LoginScreen = ({ onSuccess }: LoginScreenProps) => {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showCustomProfile, setShowCustomProfile] = useState(false);
  
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [hoveredPillar, setHoveredPillar] = useState<string | null>(null);

  // Check if session already exists in Supabase on load
  useEffect(() => {
    if (hasSupabase) {
      supabase.auth.getSession().then(({ data }: any) => {
        if (data?.session?.user) {
          const u = data.session.user;
          onSuccess({
            name: u.user_metadata?.full_name || u.email?.split('@')[0] || 'User',
            email: u.email || 'user@sankalp.local'
          });
        }
      });
    }
  }, [onSuccess]);

  const handleLoginSuccess = async (userToSet: User) => {
    setIsLoading(true);
    setErrorMessage('');
    try {
      await Promise.resolve(onSuccess(userToSet));
    } catch (err: any) {
      console.error('Login error:', err);
      setErrorMessage(err.message || 'Failed to initialize session. Please try again.');
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    try {
      if (mode === 'signin') {
        if (hasSupabase) {
          if (!email.trim()) {
            throw new Error('Please enter your email address.');
          }
          setIsLoading(true);
          const { data, error } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password
          });
          if (error) throw error;
          if (data?.user) {
            await handleLoginSuccess({
              name: data.user.user_metadata?.full_name || data.user.email?.split('@')[0] || 'User',
              email: data.user.email || email.trim()
            });
            return;
          }
        } else {
          // Local-First offline mode: zero friction entry
          const cleanInput = email.trim();
          let finalName = 'Prasad Sangale';
          let finalEmail = 'prasad@lifeos.internal';

          if (cleanInput) {
            if (cleanInput.includes('@')) {
              finalEmail = cleanInput;
              const namePart = cleanInput.split('@')[0];
              finalName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
            } else {
              finalName = cleanInput;
              finalEmail = `${cleanInput.toLowerCase().replace(/\s+/g, '.')}@sankalp.local`;
            }
          }

          await handleLoginSuccess({
            name: finalName,
            email: finalEmail
          });
          return;
        }
      } else if (mode === 'signup') {
        if (hasSupabase) {
          if (!email.trim()) throw new Error('Please enter an email address.');
          setIsLoading(true);
          const { data, error } = await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
              data: { full_name: fullName.trim() }
            }
          });
          if (error) throw error;
          if (data?.session?.user) {
            await handleLoginSuccess({
              name: fullName.trim() || data.session.user.email?.split('@')[0] || 'User',
              email: data.session.user.email || email.trim()
            });
            return;
          } else {
            setSuccessMessage(`Account created! Check ${email} for confirmation link.`);
            setIsLoading(false);
            return;
          }
        } else {
          // Local-first workspace personalization
          const cleanName = fullName.trim() || (email.trim() ? (email.includes('@') ? email.split('@')[0] : email.trim()) : 'Prasad Sangale');
          const cleanEmail = email.trim() 
            ? (email.includes('@') ? email.trim() : `${email.toLowerCase().replace(/\s+/g, '.')}@sankalp.local`)
            : 'prasad@lifeos.internal';

          await handleLoginSuccess({
            name: cleanName.charAt(0).toUpperCase() + cleanName.slice(1),
            email: cleanEmail
          });
          return;
        }
      } else if (mode === 'magic') {
        if (hasSupabase) {
          if (!email.trim()) throw new Error('Please enter an email address.');
          setIsLoading(true);
          const redirectUrl = window.location.origin + import.meta.env.BASE_URL;
          const { error } = await supabase.auth.signInWithOtp({
            email: email.trim(),
            options: { emailRedirectTo: redirectUrl }
          });
          if (error) throw error;
          setSuccessMessage(`Magic link dispatched to ${email}. Check your inbox.`);
          setIsLoading(false);
          return;
        } else {
          throw new Error('Magic Link requires Supabase environment keys.');
        }
      } else if (mode === 'forgot') {
        if (hasSupabase) {
          if (!email.trim()) throw new Error('Please enter an email address.');
          setIsLoading(true);
          const redirectUrl = window.location.origin + import.meta.env.BASE_URL;
          const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
            redirectTo: redirectUrl
          });
          if (error) throw error;
          setSuccessMessage(`Password recovery email sent to ${email}.`);
          setIsLoading(false);
          return;
        } else {
          setSuccessMessage('Local-First Mode active: No cloud password required. Click below to sign in directly.');
          setIsLoading(false);
          return;
        }
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication failed. Please verify your details.');
      setIsLoading(false);
    }
  };

  const handleGuestEntry = async () => {
    await handleLoginSuccess({
      name: 'Prasad Sangale',
      email: 'prasad@lifeos.internal'
    });
  };

  const activePillarDetail = hoveredPillar ? PILLAR_DESCRIPTIONS[hoveredPillar] : null;

  return (
    <div className="login-viewport">
      {/* Background Layers */}
      <div className="login-ambient-backdrop">
        <div className="ambient-radial-1" />
        <div className="ambient-radial-2" />
        <div className="ambient-radial-center" />
      </div>
      <div className="login-grid-overlay" />

      {/* Main Two-Column Container */}
      <div className="login-container">
        
        {/* Left Column: Brand & Animated 5-Pillar Constellation */}
        <div className="login-hero-col">
          
          <div className="reveal-0" style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 12, flexWrap: 'wrap' }}>
            <SankalpLogo variant="full" size={36} />
            <div className="brand-badge" style={{ margin: 0 }}>
              <span className="brand-badge-dot" />
              <span>System Ready</span>
            </div>
          </div>

          <h1 className="hero-headline reveal-1">
            Your life. <br />
            <span className="hero-headline-accent">In alignment.</span>
          </h1>

          <p className="hero-description reveal-2">
            One intelligent personal operating system for your goals, knowledge, priorities, and daily execution.
          </p>

          {/* Interactive Five-Pillar Universe */}
          <div className="reveal-3">
            <PillarUniverse 
              hoveredPillar={hoveredPillar} 
              onHoverPillar={setHoveredPillar} 
            />
          </div>

          {/* Dynamic Pillar Focus Detail */}
          <div className="reveal-4">
            <div className="pillar-focus-badge">
              {activePillarDetail ? (
                <>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: activePillarDetail.color, boxShadow: `0 0 8px ${activePillarDetail.color}` }} />
                  <span style={{ fontWeight: 600, color: 'var(--login-text-primary)' }}>{activePillarDetail.title}:</span>
                  <span style={{ color: 'var(--login-text-secondary)' }}>{activePillarDetail.subtitle}</span>
                </>
              ) : (
                <>
                  <Compass size={13} color="var(--login-accent)" />
                  <span style={{ color: 'var(--login-text-secondary)' }}>Everything connected. Nothing overlooked.</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Authentication Card */}
        <div className="login-panel-col reveal-2">
          <div className="auth-card">
            
            {/* Dynamic Auth Header */}
            <div className="auth-header">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                <h2 className="auth-title">
                  {!hasSupabase 
                    ? 'Welcome to Sankalp.' 
                    : mode === 'signin' ? 'Welcome back.' : mode === 'signup' ? 'Create workspace.' : mode === 'magic' ? 'Passwordless Link.' : 'Reset Password.'}
                </h2>
                {hasSupabase ? (
                  <span className="ui-pill" style={{ color: '#10B981', borderColor: 'rgba(16,185,129,0.25)', fontSize: 10 }}>
                    Cloud Sync Active
                  </span>
                ) : (
                  <span className="ui-pill" style={{ color: 'var(--login-accent)', borderColor: 'var(--login-accent-border)', fontSize: 10 }}>
                    Local-First Engine
                  </span>
                )}
              </div>
              
              <p className="auth-subtitle">
                {!hasSupabase 
                  ? 'Your sovereign personal command center. Stored 100% locally on your hardware.'
                  : mode === 'signin' ? 'Sign in to access your personal command center.' : mode === 'signup' ? 'Begin organizing your life across five core pillars.' : mode === 'magic' ? 'Receive a one-click authentication link in your email.' : 'Enter your email to receive recovery instructions.'}
              </p>
            </div>

            {/* Notification Banners */}
            {errorMessage && (
              <div className="auth-banner-error" style={{ marginBottom: 16 }}>
                <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="auth-banner-success" style={{ marginBottom: 16 }}>
                <CheckCircle2 size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{successMessage}</span>
              </div>
            )}

            {/* 1. Local-First Engine Mode (Fast, Frictionless, Consumer-grade like YouTube/Instagram) */}
            {!hasSupabase ? (
              <div style={{ marginTop: 8 }}>
                {/* 1-Click Instant Entrance Hero Button */}
                <button
                  type="button"
                  onClick={handleGuestEntry}
                  disabled={isLoading}
                  className="btn-submit"
                  style={{
                    width: '100%',
                    padding: '16px 20px',
                    fontSize: 14.5,
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 10,
                    background: 'linear-gradient(135deg, #10B981 0%, #059669 100%)',
                    boxShadow: '0 4px 18px rgba(16, 185, 129, 0.35)',
                    borderRadius: 14,
                    border: 'none',
                    color: '#FFFFFF',
                    cursor: 'pointer',
                    transition: 'all 0.2s ease'
                  }}
                  title="Enter directly into sovereign local IndexedDB workspace"
                >
                  <Zap size={18} fill="#F59E0B" color="#F59E0B" />
                  <span>Enter as Prasad Sangale</span>
                  <ArrowRight size={16} />
                </button>

                {/* Switch / Personalize Profile Toggle */}
                <div style={{ textAlign: 'center', marginTop: 14 }}>
                  <button
                    type="button"
                    onClick={() => setShowCustomProfile(!showCustomProfile)}
                    className="auth-link-btn"
                    style={{ fontSize: 12, opacity: 0.85 }}
                  >
                    {showCustomProfile ? '← Back to Prasad Sangale' : 'Or enter with a custom name'}
                  </button>
                </div>

                {/* Expandable Custom Profile Input */}
                {showCustomProfile && (
                  <form onSubmit={handleSubmit} className="auth-form" style={{ marginTop: 14 }}>
                    <div className="form-group">
                      <label className="form-label" htmlFor="customName">Your Name</label>
                      <div className="form-input-wrapper">
                        <UserIcon size={14} className="input-icon-left" />
                        <input
                          id="customName"
                          type="text"
                          placeholder="e.g. Alex Hunter"
                          value={email}
                          onChange={e => setEmail(e.target.value)}
                          className="form-input"
                          disabled={isLoading}
                          autoFocus
                        />
                      </div>
                    </div>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="btn-submit"
                      style={{ marginTop: 6 }}
                    >
                      <span>Enter Workspace</span>
                      <ArrowRight size={14} />
                    </button>
                  </form>
                )}
              </div>
            ) : (
              /* 2. Cloud Supabase Mode */
              <>
                {mode !== 'forgot' ? (
                  <div className="auth-segmented-tabs" role="tablist" aria-label="Authentication Options">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'signin'}
                      className={`auth-tab-btn ${mode === 'signin' ? 'active' : ''}`}
                      onClick={() => { setMode('signin'); setErrorMessage(''); setSuccessMessage(''); }}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'signup'}
                      className={`auth-tab-btn ${mode === 'signup' ? 'active' : ''}`}
                      onClick={() => { setMode('signup'); setErrorMessage(''); setSuccessMessage(''); }}
                    >
                      Create Account
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={mode === 'magic'}
                      className={`auth-tab-btn ${mode === 'magic' ? 'active' : ''}`}
                      onClick={() => { setMode('magic'); setErrorMessage(''); setSuccessMessage(''); }}
                    >
                      Magic Link
                    </button>
                  </div>
                ) : (
                  <div style={{ marginBottom: 16 }}>
                    <button
                      type="button"
                      onClick={() => { setMode('signin'); setErrorMessage(''); setSuccessMessage(''); }}
                      className="auth-link-btn"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5 }}
                    >
                      <ArrowLeft size={13} />
                      <span>Back to Sign In</span>
                    </button>
                  </div>
                )}

                {/* Cloud Auth Form */}
                <form onSubmit={handleSubmit} className="auth-form">
                  {mode === 'signup' && (
                    <div className="form-group reveal-init reveal-3">
                      <label className="form-label" htmlFor="fullName">Full Name</label>
                      <div className="form-input-wrapper">
                        <UserIcon size={14} className="input-icon-left" />
                        <input
                          id="fullName"
                          type="text"
                          placeholder="e.g. Alex Hunter"
                          value={fullName}
                          onChange={e => setFullName(e.target.value)}
                          className="form-input"
                          disabled={isLoading}
                          required
                        />
                      </div>
                    </div>
                  )}

                  <div className="form-group reveal-init reveal-3">
                    <label className="form-label" htmlFor="email">Email address</label>
                    <div className="form-input-wrapper">
                      <Mail size={14} className="input-icon-left" />
                      <input
                        id="email"
                        type="email"
                        placeholder="name@example.com"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        className="form-input"
                        disabled={isLoading}
                        autoComplete="email"
                        required
                      />
                    </div>
                  </div>

                  {(mode === 'signin' || mode === 'signup') && (
                    <div className="form-group reveal-init reveal-4">
                      <div className="form-label">
                        <span>Password</span>
                        {mode === 'signin' && (
                          <button
                            type="button"
                            onClick={() => { setMode('forgot'); setErrorMessage(''); }}
                            className="auth-link-btn"
                            style={{ fontSize: 11.5 }}
                          >
                            Forgot password?
                          </button>
                        )}
                      </div>
                      <div className="form-input-wrapper">
                        <Lock size={14} className="input-icon-left" />
                        <input
                          id="password"
                          type={showPassword ? 'text' : 'password'}
                          placeholder="••••••••••••"
                          value={password}
                          onChange={e => setPassword(e.target.value)}
                          className="form-input"
                          disabled={isLoading}
                          autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                          required
                        />
                        <button
                          type="button"
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          onClick={() => setShowPassword(!showPassword)}
                          className="input-icon-btn"
                        >
                          {showPassword ? <EyeOff size={14} /> : <Eye size={14} />}
                        </button>
                      </div>
                    </div>
                  )}

                  {mode === 'magic' && (
                    <p style={{ fontSize: 12, color: 'var(--login-text-secondary)', margin: '2px 0 6px 0', lineHeight: 1.4 }}>
                      We will send a one-time verification link directly to your inbox for passwordless entry.
                    </p>
                  )}

                  <div className="reveal-init reveal-5" style={{ marginTop: 4 }}>
                    <button
                      type="submit"
                      disabled={isLoading}
                      className="btn-submit"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 size={16} style={{ animation: 'ring-spin 1s linear infinite' }} />
                          <span>{mode === 'signin' ? 'Signing in…' : mode === 'signup' ? 'Creating workspace…' : mode === 'magic' ? 'Sending link…' : 'Sending reset email…'}</span>
                        </>
                      ) : (
                        <>
                          <span>
                            {mode === 'signin' && 'Sign in to Sankalp'}
                            {mode === 'signup' && 'Create Your Workspace'}
                            {mode === 'magic' && 'Send Magic Link'}
                            {mode === 'forgot' && 'Send Reset Email'}
                          </span>
                          <ArrowRight size={14} />
                        </>
                      )}
                    </button>
                  </div>
                </form>

                <div className="auth-mode-links">
                  {mode === 'signin' ? (
                    <>
                      <span>New to Sankalp?</span>
                      <button
                        type="button"
                        onClick={() => { setMode('signup'); setErrorMessage(''); setSuccessMessage(''); }}
                        className="auth-link-btn"
                      >
                        Create workspace
                      </button>
                    </>
                  ) : mode !== 'forgot' ? (
                    <>
                      <span>Already have a workspace?</span>
                      <button
                        type="button"
                        onClick={() => { setMode('signin'); setErrorMessage(''); setSuccessMessage(''); }}
                        className="auth-link-btn"
                      >
                        Sign In
                      </button>
                    </>
                  ) : null}
                </div>
              </>
            )}

            {/* Micro Telemetry Footer */}
            <div className="auth-telemetry-strip">
              <div className="auth-telemetry-item">
                <Zap size={11} color="var(--login-accent)" />
                <span>Zero Cloud Lock-in</span>
              </div>
              <span>•</span>
              <div className="auth-telemetry-item">
                <ShieldCheck size={11} color="#10B981" />
                <span>Encrypted IndexedDB</span>
              </div>
              <span>•</span>
              <div className="auth-telemetry-item">
                <Compass size={11} color="#3B82F6" />
                <span>31 Decision Tools</span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};
