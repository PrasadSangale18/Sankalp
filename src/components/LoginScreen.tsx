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
  Zap,
  Check,
  Database,
  Layers,
  Clock,
  FileText,
  HelpCircle,
  ExternalLink,
  Code2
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
            id: u.id,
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
              id: data.user.id,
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
              id: data.session.user.id,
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

      {/* Top Navigation Bar (Semantic Landmark) */}
      <header className="login-topbar">
        <div className="login-topbar-inner">
          <a href="#top" style={{ display: 'inline-flex', alignItems: 'center', textDecoration: 'none' }} aria-label="Sankalp Home">
            <SankalpLogo variant="full" size={30} />
          </a>

          <nav className="login-nav" aria-label="Primary navigation">
            <a href="#capabilities" className="login-nav-link">Capabilities</a>
            <a href="#pricing" className="login-nav-link">Free Access</a>
            <a href="#privacy" className="login-nav-link">Privacy &amp; Terms</a>
            <a href="#faq" className="login-nav-link">FAQ</a>
            <a href="#contact" className="login-nav-link">Contact</a>
            <a
              href="https://github.com/PrasadSangale18/Sankalp"
              target="_blank"
              rel="noopener noreferrer"
              className="login-nav-link"
              style={{ gap: 5 }}
            >
              <span>GitHub</span>
              <ExternalLink size={12} aria-hidden="true" />
            </a>
          </nav>

          {!hasSupabase ? (
            <button
              type="button"
              onClick={handleGuestEntry}
              disabled={isLoading}
              className="login-nav-cta"
            >
              <span>Launch Workspace</span>
              <ArrowRight size={14} aria-hidden="true" />
            </button>
          ) : (
            <a href="#auth-panel" className="login-nav-cta">
              <span>Sign In</span>
              <ArrowRight size={14} aria-hidden="true" />
            </a>
          )}
        </div>
      </header>

      {/* Main Content Landmark */}
      <main id="top" className="login-main">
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
        <div id="auth-panel" className="login-panel-col reveal-2">
          <div className="auth-card">
            
            {/* Dynamic Auth Header */}
            <div className="auth-header">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                <h2 className="auth-title">
                  {!hasSupabase 
                    ? 'Welcome to Sankalp.' 
                    : mode === 'signin' ? 'Welcome back.' : mode === 'signup' ? 'Create workspace.' : mode === 'magic' ? 'Passwordless Link.' : 'Reset Password.'}
                </h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span className="ui-pill whitespace-nowrap shrink-0" style={{ color: '#10B981', borderColor: 'rgba(16,185,129,0.28)', fontSize: 10 }}>
                    Free · MIT
                  </span>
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
              </div>
              
              <p className="auth-subtitle">
                {!hasSupabase 
                  ? 'Your sovereign personal command center. Stored 100% locally on your hardware.'
                  : mode === 'signin' ? 'Sign in to access your personal command center.' : mode === 'signup' ? 'Begin organizing your life across five core pillars: Body, Mind, Social, Money & Spiritual.' : mode === 'magic' ? 'Receive a one-click authentication link in your email.' : 'Enter your email to receive recovery instructions.'}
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
                <Zap size={11} color="var(--login-accent)" aria-hidden="true" />
                <span>{hasSupabase ? 'PKCE Cloud Auth' : 'Local-First Mode'}</span>
              </div>
              <span aria-hidden="true">•</span>
              <div className="auth-telemetry-item">
                <ShieldCheck size={11} color="#10B981" aria-hidden="true" />
                <span>{hasSupabase ? 'Postgres RLS Isolated' : 'Device IndexedDB'}</span>
              </div>
              <span aria-hidden="true">•</span>
              <div className="auth-telemetry-item">
                <Compass size={11} color="#3B82F6" aria-hidden="true" />
                <span>5 Life Pillars</span>
              </div>
            </div>

            {/* Quiet Local Storage & Privacy Notice */}
            <div className="login-privacy-banner" role="note" aria-label="Privacy and local storage notice">
              <strong>Privacy &amp; Cookie Notice:</strong> Sankalp uses zero third-party ad or analytics cookies. Notes, tasks, and metrics persist locally in browser IndexedDB (plus optional cloud sync).{' '}
              <a href="#privacy">Read Privacy Policy &amp; Terms</a>.
            </div>

          </div>
        </div>

      </div>

      {/* Capabilities Section */}
      <section id="capabilities" className="login-section" aria-labelledby="capabilities-heading">
        <div className="login-section-header">
          <span className="login-section-eyebrow">Connected Ecosystem</span>
          <h2 id="capabilities-heading" className="login-section-title">Everything aligned from goals to daily execution</h2>
          <p className="login-section-subtitle">
            Instead of scattering priorities across disconnected apps, Sankalp combines task hierarchy, long-form second-brain notes, deep focus blocks, habits, and cash-flow clarity inside one offline-capable workspace.
          </p>
        </div>

        <div className="login-cards-grid">
          <article className="login-info-card">
            <h3><Layers size={16} color="var(--login-accent)" aria-hidden="true" /> Eisenhower Task Hierarchy</h3>
            <p>
              Organize parent goals, subtasks, dependencies, and deadlines across Do, Decide, Delegate, and Delete quadrants with live priority filtering and quick-capture shortcuts.
            </p>
          </article>

          <article className="login-info-card">
            <h3><FileText size={16} color="#3B82F6" aria-hidden="true" /> Independent Notes &amp; Mind Maps</h3>
            <p>
              Write unrestricted long-form Markdown notes without forced categories, and attach dedicated per-note visual mind maps whenever you need structured knowledge graphs.
            </p>
          </article>

          <article className="login-info-card">
            <h3><Clock size={16} color="#F59E0B" aria-hidden="true" /> Deep Work &amp; Circadian Blocking</h3>
            <p>
              Lock onto a single priority task with customizable Pomodoro and deep-work timers, park distracting urges cleanly, and review daily time-blocked routines.
            </p>
          </article>

          <article className="login-info-card">
            <h3><Compass size={16} color="#10B981" aria-hidden="true" /> Skills, Fitness &amp; Cash-Flow Engine</h3>
            <p>
              Measure progress across Body, Mind, Social, Spirit, and Money — tracking personal cash-flow discipline, structured skills practice, and peer accountability metrics.
            </p>
          </article>
        </div>
      </section>

      {/* Transparent Pricing & Open-Source Trust */}
      <section id="pricing" className="login-section" aria-labelledby="pricing-heading">
        <div className="login-section-header">
          <span className="login-section-eyebrow">Pricing &amp; Verification</span>
          <h2 id="pricing-heading" className="login-section-title">100% Free Forever. Open Source under MIT.</h2>
          <p className="login-section-subtitle">
            No subscriptions, no paywalled productivity modules, and no data monetization. Use Sankalp free in your browser or self-host the repository.
          </p>
        </div>

        <div className="login-two-col">
          <div className="login-info-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <h3>Sovereign Local Workspace</h3>
              <span style={{ fontSize: 18, fontWeight: 800, color: '#10B981' }}>$0 / Free</span>
            </div>
            <p>Runs immediately on your device via browser IndexedDB with full offline PWA support.</p>
            <ul className="login-feature-list">
              <li><Check size={15} color="#10B981" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" /><span>All 14+ modules included: Matrix, Notes, Mind Maps, Focus, Habits &amp; Cash-Flow</span></li>
              <li><Check size={15} color="#10B981" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" /><span>Three adaptive themes: Green Dark, Neutral Charcoal Dark &amp; Light</span></li>
              <li><Check size={15} color="#10B981" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" /><span>Instant JSON &amp; Markdown export so you never lose data ownership</span></li>
            </ul>
          </div>

          <div className="login-info-card">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <h3>Optional Cloud Sync &amp; BYOK AI</h3>
              <span style={{ fontSize: 18, fontWeight: 800, color: 'var(--login-accent)' }}>Free · MIT</span>
            </div>
            <p>Connect your own Supabase PostgreSQL project or AI key whenever multi-device sync is needed.</p>
            <ul className="login-feature-list">
              <li><Check size={15} color="var(--login-accent)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" /><span>Row-Level Security (RLS) isolated per-user Postgres sync</span></li>
              <li><Check size={15} color="var(--login-accent)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" /><span>Session-only Bring-Your-Own-Key support for Gemini or OpenAI helpers</span></li>
              <li><Check size={15} color="var(--login-accent)" style={{ flexShrink: 0, marginTop: 2 }} aria-hidden="true" /><span>Auditable source code available for inspection on GitHub</span></li>
            </ul>
          </div>
        </div>

        <div className="login-trust-strip" aria-label="Security and quality verification badges">
          <div className="login-trust-badge">
            <ShieldCheck size={17} color="#10B981" aria-hidden="true" />
            <span>Zero Ad-Tracking Cookies</span>
          </div>
          <div className="login-trust-badge">
            <Code2 size={17} color="var(--login-accent)" aria-hidden="true" />
            <span>MIT Open-Source Codebase</span>
          </div>
          <div className="login-trust-badge">
            <Database size={17} color="#3B82F6" aria-hidden="true" />
            <span>Offline-First IndexedDB Vault</span>
          </div>
          <div className="login-trust-badge">
            <CheckCircle2 size={17} color="#10B981" aria-hidden="true" />
            <span>321 Automated Tests Verified</span>
          </div>
        </div>
      </section>

      {/* Privacy Policy, Cookie Notice & Terms */}
      <section id="privacy" className="login-section" aria-labelledby="privacy-heading">
        <div className="login-section-header">
          <span className="login-section-eyebrow">Privacy, Storage &amp; Terms</span>
          <h2 id="privacy-heading" className="login-section-title">Clear data sovereignty with zero hidden tracking</h2>
          <p className="login-section-subtitle">
            Transparency is built into the architecture. Here is exactly what is stored and how your workspace operates.
          </p>
        </div>

        <div className="login-two-col">
          <article className="login-info-card">
            <h3><ShieldCheck size={16} color="#10B981" aria-hidden="true" /> Privacy &amp; Cookie Disclosure</h3>
            <p>
              Sankalp operates without advertising pixels, behavioral profiling, or cross-site tracking cookies. Your tasks, notes, journal logs, and financial records are stored locally in your browser&apos;s IndexedDB (`Dexie`), while `localStorage` remembers only essential workspace preferences such as your chosen theme.
            </p>
          </article>

          <article className="login-info-card">
            <h3><FileText size={16} color="var(--login-accent)" aria-hidden="true" /> Terms &amp; Open-Source License</h3>
            <p>
              Sankalp is released as free open-source software under the MIT License. You retain complete ownership of every note, task, mind map, and ledger entry you create, with built-in export tools and open access to the source code on GitHub.
            </p>
          </article>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="login-section" aria-labelledby="faq-heading">
        <div className="login-section-header">
          <span className="login-section-eyebrow">FAQ</span>
          <h2 id="faq-heading" className="login-section-title">Frequently Asked Questions</h2>
        </div>

        <div className="login-two-col">
          <article className="login-info-card">
            <h3><HelpCircle size={15} color="var(--login-accent)" aria-hidden="true" /> Where is my personal data stored?</h3>
            <p>
              By default, 100% of your workspace stays privately inside your device&apos;s browser IndexedDB storage. If you connect optional Supabase credentials, synced records remain protected by per-user database security rules.
            </p>
          </article>

          <article className="login-info-card">
            <h3><HelpCircle size={15} color="var(--login-accent)" aria-hidden="true" /> Does Sankalp cost anything or require signup?</h3>
            <p>
              No. Click &ldquo;Enter Local Workspace&rdquo; above to start immediately with zero account creation or credit card required. All features are free and open source under the MIT License.
            </p>
          </article>

          <article className="login-info-card">
            <h3><HelpCircle size={15} color="var(--login-accent)" aria-hidden="true" /> Can I install it and work offline?</h3>
            <p>
              Yes. Sankalp ships as an installable Progressive Web App (PWA) with service-worker caching so you can capture tasks, write notes, and run deep-work timers without an internet connection.
            </p>
          </article>

          <article className="login-info-card">
            <h3><HelpCircle size={15} color="var(--login-accent)" aria-hidden="true" /> How do I contact support or report a bug?</h3>
            <p>
              You can open an issue, feature request, or security report directly on the official GitHub repository linked in the footer below.
            </p>
          </article>
        </div>
      </section>
      </main>

      {/* Semantic Footer & Contact Landmark */}
      <footer id="contact" className="login-footer" role="contentinfo">
        <div className="login-footer-inner">
          <div>
            <SankalpLogo variant="full" size={28} />
            <p style={{ margin: '12px 0 10px', fontSize: 13.5, lineHeight: 1.6, color: 'var(--login-text-secondary)', maxWidth: 400 }}>
              Sankalp is a free, open-source Human Operating System built for intentional planning, second-brain clarity, and daily execution.
            </p>
            <p style={{ margin: 0, fontSize: 12, color: 'var(--login-text-tertiary)' }}>
              Free &amp; Open Source · MIT License · Local-First Architecture
            </p>
          </div>

          <div>
            <h3>Explore</h3>
            <ul className="login-footer-links">
              <li><a href="#top" className="login-footer-link">Workspace Entry</a></li>
              <li><a href="#capabilities" className="login-footer-link">Capabilities</a></li>
              <li><a href="#pricing" className="login-footer-link">Pricing &amp; License</a></li>
              <li><a href="#privacy" className="login-footer-link">Privacy Policy &amp; Terms</a></li>
              <li><a href="#faq" className="login-footer-link">FAQ</a></li>
            </ul>
          </div>

          <div>
            <h3>Contact &amp; Open Source</h3>
            <ul className="login-footer-links">
              <li>
                <a href="https://github.com/PrasadSangale18/Sankalp" target="_blank" rel="noopener noreferrer" className="login-footer-link">
                  GitHub Repository
                </a>
              </li>
              <li>
                <a href="https://github.com/PrasadSangale18/Sankalp/issues/new" target="_blank" rel="noopener noreferrer" className="login-footer-link">
                  Support &amp; Bug Reports
                </a>
              </li>
              <li>
                <a href="https://github.com/PrasadSangale18/Sankalp/blob/main/CONTRIBUTING.md" target="_blank" rel="noopener noreferrer" className="login-footer-link">
                  Contributing Guide
                </a>
              </li>
              <li>
                <a href="https://github.com/PrasadSangale18/Sankalp/blob/main/LICENSE" target="_blank" rel="noopener noreferrer" className="login-footer-link">
                  MIT License
                </a>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
};
