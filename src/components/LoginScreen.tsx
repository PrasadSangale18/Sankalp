import { useState, useEffect } from 'react';
import { supabase, hasSupabase } from '../utils/supabaseClient';
import {
  evaluatePasswordStrength,
  getSafeAuthRedirectUrl,
  isValidEmailFormat,
  logSecurityEvent,
} from '../utils/securityAudit';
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
  physical: { title: 'Body', subtitle: 'Fitness, looksmaxxing, vitality & recovery', color: '#10B981' },
  mental: { title: 'Mind', subtitle: 'Deep work, study sessions, flashcards & clarity', color: '#3B82F6' },
  relational: { title: 'Social', subtitle: 'Charisma, connection, community & empathy', color: '#F43F5E' },
  spiritual: { title: 'Spirit', subtitle: 'Purpose, stillness, presence & principles', color: '#A855F7' },
  financial: { title: 'Money', subtitle: 'Skills, leverage, stewardship & wealth', color: '#06B6D4' },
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
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [cooldownUntil, setCooldownUntil] = useState<number>(0);
  const [cooldownLeft, setCooldownLeft] = useState(0);

  useEffect(() => {
    if (!cooldownUntil) return;
    const tick = () => {
      const rem = Math.max(0, Math.ceil((cooldownUntil - Date.now()) / 1000));
      setCooldownLeft(rem);
      if (rem === 0) setCooldownUntil(0);
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [cooldownUntil]);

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

  const passwordStrength = evaluatePasswordStrength(password);

  const handleGoogleOAuth = async () => {
    if (!hasSupabase || isLoading || cooldownLeft > 0) return;
    setErrorMessage('');
    setSuccessMessage('');
    setIsLoading(true);
    try {
      logSecurityEvent('oauth_initiated', 'cloud_pkce');
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: getSafeAuthRedirectUrl(),
          queryParams: { access_type: 'offline', prompt: 'consent' },
        },
      });
      if (error) throw error;
    } catch {
      setErrorMessage('Unable to start Google sign-in right now. Please try email sign-in.');
      setIsLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!hasSupabase || isLoading || !isValidEmailFormat(email)) {
      setErrorMessage('Enter a valid email address first to resend verification.');
      return;
    }
    setIsLoading(true);
    setErrorMessage('');
    try {
      await supabase.auth.resend({
        type: 'signup',
        email: email.trim(),
        options: { emailRedirectTo: getSafeAuthRedirectUrl() },
      });
      logSecurityEvent('verification_resent', 'cloud_pkce', email);
      setSuccessMessage('If an unverified account exists for that email, a new verification link has been sent.');
    } catch {
      setSuccessMessage('If an unverified account exists for that email, a new verification link has been sent.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    if (cooldownLeft > 0) {
      setErrorMessage(`Too many attempts. Please wait ${cooldownLeft}s before trying again.`);
      return;
    }
    setErrorMessage('');
    setSuccessMessage('');

    try {
      if (mode === 'signin') {
        if (hasSupabase) {
          if (!isValidEmailFormat(email)) {
            throw new Error('Please enter a valid email address.');
          }
          if (!password) {
            throw new Error('Please enter your password.');
          }
          setIsLoading(true);
          const { data, error } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password
          });
          if (error) {
            const nextAttempts = failedAttempts + 1;
            setFailedAttempts(nextAttempts);
            logSecurityEvent('login_failed', 'cloud_pkce', email);
            if (nextAttempts >= 5) {
              const delaySec = Math.min(60, 15 * (nextAttempts - 4));
              setCooldownUntil(Date.now() + delaySec * 1000);
              logSecurityEvent('throttle_triggered', 'cloud_pkce', email);
            }
            throw new Error('Invalid email or password. Please verify your credentials.');
          }
          if (data?.user) {
            setFailedAttempts(0);
            logSecurityEvent('login_success', 'cloud_pkce', data.user.email || email);
            await handleLoginSuccess({
              name: data.user.user_metadata?.full_name || data.user.email?.split('@')[0] || 'User',
              email: data.user.email || email.trim()
            });
            return;
          }
        } else {
          // Local-First offline mode: zero friction entry
          const cleanInput = email.trim();
          let finalName = 'Workspace Owner';
          let finalEmail = 'local@sankalp.internal';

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

          logSecurityEvent('login_success', 'local_first', finalEmail);
          await handleLoginSuccess({
            name: finalName,
            email: finalEmail
          });
          return;
        }
      } else if (mode === 'signup') {
        if (hasSupabase) {
          if (!isValidEmailFormat(email)) throw new Error('Please enter a valid email address.');
          if (!passwordStrength.valid) {
            throw new Error(passwordStrength.reason || 'Please choose a stronger password.');
          }
          setIsLoading(true);
          logSecurityEvent('signup_attempt', 'cloud_pkce', email);
          const { data, error } = await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
              emailRedirectTo: getSafeAuthRedirectUrl(),
              data: { full_name: fullName.trim() }
            }
          });
          if (error) {
            throw new Error('Unable to complete registration. Please check your details or sign in.');
          }
          if (data?.session?.user) {
            logSecurityEvent('login_success', 'cloud_pkce', data.session.user.email || email);
            await handleLoginSuccess({
              name: fullName.trim() || data.session.user.email?.split('@')[0] || 'User',
              email: data.session.user.email || email.trim()
            });
            return;
          } else {
            setSuccessMessage('Verification link dispatched if this email is eligible. Please check your inbox.');
            setIsLoading(false);
            return;
          }
        } else {
          // Local-first workspace personalization
          const cleanName = fullName.trim() || (email.trim() ? (email.includes('@') ? email.split('@')[0] : email.trim()) : 'Workspace Owner');
          const cleanEmail = email.trim() 
            ? (email.includes('@') ? email.trim() : `${email.toLowerCase().replace(/\s+/g, '.')}@sankalp.local`)
            : 'local@sankalp.internal';

          logSecurityEvent('login_success', 'local_first', cleanEmail);
          await handleLoginSuccess({
            name: cleanName.charAt(0).toUpperCase() + cleanName.slice(1),
            email: cleanEmail
          });
          return;
        }
      } else if (mode === 'magic') {
        if (hasSupabase) {
          if (!isValidEmailFormat(email)) throw new Error('Please enter a valid email address.');
          setIsLoading(true);
          const redirectUrl = getSafeAuthRedirectUrl();
          await supabase.auth.signInWithOtp({
            email: email.trim(),
            options: { emailRedirectTo: redirectUrl }
          });
          logSecurityEvent('magic_link_requested', 'cloud_pkce', email);
          setSuccessMessage('If your email is eligible, a one-time sign-in link has been sent.');
          setIsLoading(false);
          return;
        } else {
          throw new Error('Magic Link requires Supabase environment keys.');
        }
      } else if (mode === 'forgot') {
        if (hasSupabase) {
          if (!isValidEmailFormat(email)) throw new Error('Please enter a valid email address.');
          setIsLoading(true);
          const redirectUrl = getSafeAuthRedirectUrl();
          await supabase.auth.resetPasswordForEmail(email.trim(), {
            redirectTo: redirectUrl
          });
          logSecurityEvent('password_reset_requested', 'cloud_pkce', email);
          setSuccessMessage('If an account exists for that email, recovery instructions have been sent.');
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
      name: 'Workspace Owner',
      email: 'local@sankalp.internal'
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
      <main className="login-container">
        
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
                  <span className="ui-pill whitespace-nowrap shrink-0" style={{ color: '#10B981', borderColor: 'rgba(16,185,129,0.25)', fontSize: 10 }}>
                    Cloud Sync Active
                  </span>
                ) : (
                  <span className="ui-pill whitespace-nowrap shrink-0" style={{ color: 'var(--login-accent)', borderColor: 'var(--login-accent-border)', fontSize: 10 }}>
                    Local-First Engine
                  </span>
                )}
              </div>
              
              <p className="auth-subtitle">
                {!hasSupabase 
                  ? 'Your sovereign personal command center. Stored 100% locally on your hardware.'
                  : mode === 'signin' ? 'Sign in to access your personal command center.' : mode === 'signup' ? 'Begin organizing your life across four core pillars: Body, Mind, Social & Money.' : mode === 'magic' ? 'Receive a one-click authentication link in your email.' : 'Enter your email to receive recovery instructions.'}
              </p>
            </div>

            {/* Notification Banners */}
            {errorMessage && (
              <div className="auth-banner-error" role="alert" aria-live="assertive" style={{ marginBottom: 16 }}>
                <AlertCircle size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{errorMessage}</span>
              </div>
            )}

            {successMessage && (
              <div className="auth-banner-success" role="status" aria-live="polite" style={{ marginBottom: 16 }}>
                <CheckCircle2 size={15} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{successMessage}</span>
              </div>
            )}

            {/* 1. Local-First Engine Mode (Fast, Frictionless, Consumer-grade like YouTube/Instagram) */}
            {!hasSupabase ? (
              <div style={{ marginTop: 8 }}>
                {!showCustomProfile && (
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
                    <span>Enter Local Workspace</span>
                    <ArrowRight size={16} />
                  </button>
                )}

                {/* Switch / Personalize Profile Toggle */}
                <div style={{ textAlign: 'center', marginTop: 14 }}>
                  <button
                    type="button"
                    onClick={() => setShowCustomProfile(!showCustomProfile)}
                    className="auth-link-btn"
                    style={{ fontSize: 12, opacity: 0.85 }}
                  >
                    {showCustomProfile ? '← Back to Quick Entry' : 'Or enter with a custom name'}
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
                      {mode === 'signup' && password.length > 0 && (
                        <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 4 }}>
                          <div style={{ display: 'flex', gap: 4 }}>
                            {[1, 2, 3, 4].map((lvl) => (
                              <div
                                key={lvl}
                                style={{
                                  flex: 1,
                                  height: 4,
                                  borderRadius: 4,
                                  background:
                                    passwordStrength.score >= lvl
                                      ? passwordStrength.score >= 3
                                        ? '#10B981'
                                        : passwordStrength.score === 2
                                        ? '#F59E0B'
                                        : '#EF4444'
                                      : 'rgba(148, 163, 184, 0.25)',
                                }}
                              />
                            ))}
                          </div>
                          <span style={{ fontSize: 11, color: passwordStrength.valid ? '#10B981' : 'var(--login-text-secondary)' }}>
                            Strength: {passwordStrength.label} {passwordStrength.reason ? `— ${passwordStrength.reason}` : ''}
                          </span>
                        </div>
                      )}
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
                      disabled={isLoading || cooldownLeft > 0}
                      className="btn-submit"
                    >
                      {isLoading ? (
                        <>
                          <Loader2 size={16} style={{ animation: 'ring-spin 1s linear infinite' }} />
                          <span>{mode === 'signin' ? 'Signing in…' : mode === 'signup' ? 'Creating workspace…' : mode === 'magic' ? 'Sending link…' : 'Sending reset email…'}</span>
                        </>
                      ) : cooldownLeft > 0 ? (
                        <span>Wait {cooldownLeft}s before retrying</span>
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

                {hasSupabase && (mode === 'signin' || mode === 'signup') && (
                  <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <button
                      type="button"
                      onClick={handleGoogleOAuth}
                      disabled={isLoading || cooldownLeft > 0}
                      className="auth-link-btn"
                      style={{
                        width: '100%',
                        padding: '10px 14px',
                        borderRadius: 12,
                        border: '1px solid var(--login-border)',
                        background: 'var(--login-input-bg)',
                        color: 'var(--login-text-primary)',
                        fontSize: 13,
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 8,
                        cursor: 'pointer',
                      }}
                    >
                      <span>Continue with Google (PKCE)</span>
                    </button>
                    {mode === 'signup' && (
                      <button
                        type="button"
                        onClick={handleResendVerification}
                        disabled={isLoading}
                        className="auth-link-btn"
                        style={{ fontSize: 11.5, textAlign: 'center', opacity: 0.85 }}
                      >
                        Resend verification email
                      </button>
                    )}
                  </div>
                )}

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

            {/* Honest Security Posture Footer */}
            <div className="auth-telemetry-strip">
              <div className="auth-telemetry-item">
                <Zap size={11} color="var(--login-accent)" />
                <span>{hasSupabase ? 'PKCE Cloud Auth' : 'Local-First Mode'}</span>
              </div>
              <span>•</span>
              <div className="auth-telemetry-item">
                <ShieldCheck size={11} color="#10B981" />
                <span>{hasSupabase ? 'Postgres RLS Isolated' : 'Device IndexedDB'}</span>
              </div>
              <span>•</span>
              <div className="auth-telemetry-item">
                <Compass size={11} color="#3B82F6" />
                <span>4 Life Pillars</span>
              </div>
            </div>

          </div>
        </div>

      </main>
    </div>
  );
};
