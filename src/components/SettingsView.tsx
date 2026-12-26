import { useState, useRef, useEffect } from 'react';
import { useStore } from '../store';
import { db, switchActiveDatabase } from '../db';
import { supabase, hasSupabase, signOutSession } from '../utils/supabaseClient';
import { syncState, subscribeSync, triggerSync, stopAutoSync, type SyncStatus, resolveConflict } from '../utils/syncEngine';
import { Settings, Cloud, Database, History, AlertTriangle, Download, Upload, RotateCw, Wifi, WifiOff, Sparkles, ShieldCheck, Lock, CheckCircle2, ExternalLink, Check, Palette } from 'lucide-react';
import { SocialGridWidget } from './common/SocialGridWidget';
import { ProfileForm } from './ProfileForm';
import { SettingsPanel } from './SettingsPanel';
import { THEME_MODES, type ThemeMode } from '../types/theme';
import { getStoredTheme } from '../theme/themePersistence';
import { useToast } from './common/toastContext';
import { markBackupCompleted } from './common/StorageSafetyBanners';
import {
  downloadSankalpBackup,
  parseSankalpBackup,
  restoreSankalpBackup,
  type SankalpLocalBackup,
} from '../utils/backup';
import { clearSessionAiKey } from '../utils/aiKeyStorage';

interface SettingsViewProps {
  themeMode?: ThemeMode;
  onSetThemeMode?: (mode: ThemeMode) => void;
}

export const SettingsView = ({ themeMode, onSetThemeMode }: SettingsViewProps = {}) => {
  const exportData = useStore(s => s.exportData);
  const importData = useStore(s => s.importData);
  const undoImport = useStore(s => s.undoImport);
  const seedDefaultData = useStore(s => s.seedDefaultData);
  const user = useStore(s => s.user);
  const setUser = useStore(s => s.setUser);
  const { addToast } = useToast();

  const [localTheme, setLocalTheme] = useState<ThemeMode>(() => getStoredTheme());
  const activeTheme = themeMode ?? localTheme;

  const handleSelectTheme = (mode: ThemeMode) => {
    setLocalTheme(mode);
    onSetThemeMode?.(mode);
  };

  const [snapshots, setSnapshots] = useState<any[]>([]);
  const [backupDate, setBackupDate] = useState<string>(() => {
    const lastBackup =
      localStorage.getItem('sankalp_last_backup_at') ||
      localStorage.getItem('sankalp_last_backup') ||
      localStorage.getItem('lifeos_last_backup');
    return lastBackup ? new Date(parseInt(lastBackup)).toLocaleString() : 'Never';
  });
  
  const fileRef = useRef<HTMLInputElement>(null);

  const [session, setSession] = useState<any>(null);
  const [authEmail, setAuthEmail] = useState('');
  const [authStatus, setAuthStatus] = useState<string>(() => {
    if (typeof window !== 'undefined' && window.location.hash.includes('error_description')) {
      const params = new URLSearchParams(window.location.hash.replace('#', '?'));
      const msg = `Error: ${params.get('error_description')?.replace(/\+/g, ' ')}`;
      window.history.replaceState(null, '', window.location.pathname);
      return msg;
    }
    return '';
  });
  const [status, setStatus] = useState<SyncStatus>('offline');
  const [isOnline, setIsOnline] = useState(() => typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [outboxCount, setOutboxCount] = useState(0);
  const [lastSyncTime, setLastSyncTime] = useState(syncState.lastSyncTime);

  const lastSyncStr = lastSyncTime ? new Date(lastSyncTime).toLocaleString() : 'Never';

  useEffect(() => {
    db.snapshots.toArray().then(setSnapshots);
    db.outbox.count().then(setOutboxCount).catch(() => {});

    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    const timer = setInterval(() => {
      db.outbox.count().then(setOutboxCount).catch(() => {});
      setLastSyncTime(syncState.lastSyncTime);
    }, 2500);

    if (hasSupabase) {
      supabase.auth.getSession().then(({ data }: any) => setSession(data.session));
      const { data: authListener } = supabase.auth.onAuthStateChange((event: any, s: any) => {
        setSession(s);
        if (s?.user?.id && event === 'SIGNED_IN') {
          switchActiveDatabase(s.user.id);
          setUser({
            id: s.user.id,
            name: s.user.user_metadata?.full_name || s.user.email?.split('@')[0] || 'User',
            email: s.user.email || 'user@sankalp.local'
          });
          triggerSync();
        }
      });
      return () => {
        window.removeEventListener('online', onOnline);
        window.removeEventListener('offline', onOffline);
        clearInterval(timer);
        authListener.subscription.unsubscribe();
      };
    }

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    return subscribeSync((st) => {
      setStatus(st);
      db.outbox.count().then(setOutboxCount).catch(() => {});
      setLastSyncTime(syncState.lastSyncTime);
    });
  }, []);

  const handleExport = async () => {
    const data = await exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sankalp-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    
    const now = Date.now();
    markBackupCompleted();
    localStorage.setItem('sankalp_last_backup', now.toString());
    localStorage.setItem('lifeos_last_backup', now.toString());
    setBackupDate(new Date(now).toLocaleString());
  };

  const [pendingRestore, setPendingRestore] = useState<any>(null);
  const localBackupFileRef = useRef<HTMLInputElement>(null);
  const [pendingLocalBackup, setPendingLocalBackup] = useState<{
    backup: SankalpLocalBackup;
    keyCount: number;
  } | null>(null);
  const [localBackupError, setLocalBackupError] = useState<string | null>(null);

  const handleLocalBackupFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      addToast('File Too Large', 'Backup files must be under 10 MB.', 'error');
      return;
    }
    setLocalBackupError(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      const content = typeof ev.target?.result === 'string' ? ev.target.result : '';
      const result = parseSankalpBackup(content);
      if (!result.ok) {
        setPendingLocalBackup(null);
        setLocalBackupError(result.error);
        addToast('Invalid Backup', result.error, 'error');
        return;
      }
      setPendingLocalBackup({ backup: result.backup, keyCount: result.keyCount });
    };
    reader.readAsText(file);
  };

  const confirmLocalBackupRestore = (mode: 'merge' | 'replace') => {
    if (!pendingLocalBackup) return;
    const { restoredCount } = restoreSankalpBackup(pendingLocalBackup.backup, mode);
    setPendingLocalBackup(null);
    setLocalBackupError(null);
    addToast(
      'Utilities & Settings Restored',
      `Restored ${restoredCount} sankalp_* keys (${mode}). Reload if needed to refresh open utilities.`,
      'success',
    );
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      addToast('File Too Large', 'Backup files must be under 10 MB.', 'error');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = async (ev) => {
      if (ev.target?.result) {
        try {
          const data = JSON.parse(ev.target.result as string);
          const rawItems = Array.isArray(data?.items)
            ? data.items
            : Array.isArray(data?.data?.items)
            ? data.data.items
            : null;
          if (!rawItems) throw new Error();
          const rawSnaps = Array.isArray(data?.snapshots)
            ? data.snapshots
            : Array.isArray(data?.data?.snapshots)
            ? data.data.snapshots
            : [];
          setPendingRestore({
            jsonData: ev.target.result as string,
            fileItems: rawItems.length,
            fileTasks: rawItems.filter((i: any) => i?.type === 'task').length,
            fileNotes: rawItems.filter((i: any) => i?.type === 'note').length,
            fileBatches: rawSnaps.length
          });
        } catch {
          addToast('Invalid Format', 'Failed to read backup: Invalid file format.', 'error');
        }
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const confirmRestore = async (mode: 'replace' | 'merge' = 'replace') => {
    if (!pendingRestore) return;
    try {
      if (mode === 'replace') {
        try {
          const currentBackup = await exportData();
          const blob = new Blob([currentBackup], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `sankalp-pre-restore-${Date.now()}.json`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 1000);
        } catch {
          // Local IndexedDB snapshot still protects restore atomically
        }
      }
      await importData(pendingRestore.jsonData, mode);
      addToast(
        'Backup Restored',
        mode === 'merge' ? 'Backup merged cleanly into your workspace!' : 'Workspace replaced after saving safety snapshot.',
        'success'
      );
      setPendingRestore(null);
      db.snapshots.toArray().then(setSnapshots);
    } catch {
      addToast('Restore Failed', 'Failed to restore backup: Invalid data. Existing items preserved.', 'error');
    }
  };

  const handleRestoreSnapshot = async (id: string) => {
    if (window.confirm('Undo this batch and move its items to Trash?')) {
      await undoImport(id);
      db.snapshots.toArray().then(setSnapshots);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasSupabase || !supabase) {
      setAuthStatus('Cloud sync is not configured in Local-First mode.');
      return;
    }
    setAuthStatus('Sending link...');
    try {
      const redirectUrl = window.location.origin + import.meta.env.BASE_URL;
      const { error } = await supabase.auth.signInWithOtp({
        email: authEmail,
        options: { emailRedirectTo: redirectUrl }
      });
      if (error) throw error;
      setAuthStatus('Check your email for the magic sign-in link.');
    } catch {
      setAuthStatus('Unable to send sign-in link. Please verify your email and try again.');
    }
  };

  const handleSignOutOnly = async () => {
    stopAutoSync();
    clearSessionAiKey();
    try {
      await signOutSession('local');
    } catch {
      // Ignore network errors on sign-out
    }
    switchActiveDatabase(null);
    useStore.setState({ items: [] });
    syncState.lastSyncTime = 0;
    syncState.lastSyncId = '';
    syncState.pendingConflictResolution = false;
    syncState.schemaMismatch = false;
    await setUser(null);
  };

  const handleSignOutAndClear = async () => {
    if (window.confirm('Sign out and DELETE ALL LOCAL DATA on this device? Ensure your cloud sync is current.')) {
      stopAutoSync();
      await db.items.clear();
      await db.outbox.clear();
      await db.snapshots.clear();
      await db.syncMeta.clear();
      await db.store.clear();
      clearSessionAiKey();
      if (typeof window !== 'undefined' && window.localStorage) {
        const keysToRemove: string[] = [];
        for (let i = 0; i < window.localStorage.length; i++) {
          const k = window.localStorage.key(i);
          if (k && (k.startsWith('sankalp_') || k.startsWith('lifeos_') || k.startsWith('promptwise_'))) {
            keysToRemove.push(k);
          }
        }
        keysToRemove.forEach((k) => {
          try { window.localStorage.removeItem(k); } catch {}
        });
      }
      syncState.lastSyncTime = 0;
      syncState.lastSyncId = '';
      syncState.pendingConflictResolution = false;
      syncState.schemaMismatch = false;
      switchActiveDatabase(null);
      useStore.setState({ items: [] });
      await setUser(null);
      try {
        await signOutSession('local');
      } catch {
        // Ignore network errors when clearing local device
      }
      window.location.reload();
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* Settings Header */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: "16px 20px", 
          display: "flex", 
          alignItems: "center", 
          gap: 10,
          background: "var(--bg-surface)"
        }}
      >
        <div style={{ width: 28, height: 28, borderRadius: 8, background: "rgba(255,255,255,0.06)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Settings size={15} color="var(--text-secondary)" />
        </div>
        <div>
          <div className="card-title" style={{ fontSize: 16 }}>Settings & Storage</div>
          <div className="text-secondary" style={{ fontSize: 12 }}>Manage local IndexedDB database, cloud synchronization, and full backups.</div>
        </div>
      </div>

      {/* Progressive Disclosure User Profile (Sweller 1988 Working Memory Standard) */}
      <ProfileForm
        initialData={{
          name: user?.name,
          email: user?.email,
          role: user?.role,
        }}
        onSaveSection={async (_section, updates) => {
          await setUser({
            ...(user?.id ? { id: user.id } : {}),
            name: updates.name ?? user?.name ?? 'Workspace Owner',
            email: updates.email ?? user?.email ?? 'local@sankalp.internal',
            role: updates.role ?? user?.role ?? 'Sovereign Life OS'
          });
        }}
      />

      {/* Progressive Disclosure Quick Settings (Tidwell 2005 Staged Revelation) */}
      <SettingsPanel />

      {/* Visual Theme & Appearance Section */}
      <div className="glass-panel" style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Palette size={16} color="var(--accent-primary)" />
            <span className="card-title" style={{ fontSize: 15 }}>Appearance & Visual Theme</span>
          </div>

          <span 
            className="ui-pill" 
            style={{ 
              color: 'var(--accent-primary)',
              borderColor: 'var(--border-default)',
              fontSize: 11,
              fontWeight: 600,
              textTransform: 'uppercase',
              letterSpacing: '0.04em'
            }}
          >
            {activeTheme === 'green-dark' ? '🌲 Green Dark Active' : activeTheme === 'full-dark' ? '🖤 Full Dark (Charcoal) Active' : '☀️ Full Light Active'}
          </span>
        </div>

        <p style={{ fontSize: 12.5, color: "var(--text-secondary)", margin: 0, lineHeight: 1.45 }}>
          Personalize your Life OS command center. Choose between authentic Sankalp Zen forest slate, calm Notion/Keep-inspired charcoal dark mode, or crisp porcelain daylight.
        </p>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
          {THEME_MODES.map((t) => {
            const isSelected = activeTheme === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => handleSelectTheme(t.id)}
                className="cursor-pointer"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  padding: "14px 16px",
                  borderRadius: 14,
                  background: isSelected 
                    ? (t.id === 'green-dark' ? 'rgba(46, 125, 91, 0.14)' : t.id === 'full-dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.06)')
                    : 'var(--bg-surface-elevated)',
                  border: isSelected ? `2px solid ${t.accentColor}` : '1px solid var(--border-subtle)',
                  textAlign: "left",
                  transition: "all 0.18s ease",
                  position: "relative",
                  boxShadow: isSelected ? `0 4px 16px ${t.accentColor}25` : 'none'
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", marginBottom: 10 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ fontSize: 18 }}>{t.icon}</span>
                    <span style={{ fontSize: 13.5, fontWeight: 700, color: "var(--text-primary)" }}>{t.shortName}</span>
                  </div>
                  {isSelected && (
                    <span 
                      style={{ 
                        width: 18, 
                        height: 18, 
                        borderRadius: "50%", 
                        background: t.accentColor, 
                        color: '#FFFFFF', 
                        display: "flex", 
                        alignItems: "center", 
                        justifyContent: "center" 
                      }}
                    >
                      <Check size={11} strokeWidth={3} />
                    </span>
                  )}
                </div>

                {/* Mini Swatch Bar */}
                <div style={{ display: "flex", alignItems: "center", gap: 4, width: "100%", marginBottom: 10 }}>
                  <div style={{ flex: 2, height: 14, borderRadius: 4, background: t.canvasBg, border: "1px solid var(--border-default)" }} title="Canvas background" />
                  <div style={{ flex: 2, height: 14, borderRadius: 4, background: t.cardBg, border: "1px solid var(--border-default)" }} title="Card surface" />
                  <div style={{ flex: 1, height: 14, borderRadius: 4, background: t.accentColor, border: "1px solid var(--border-default)" }} title="Accent color" />
                </div>

                <span style={{ fontSize: 11.5, color: "var(--text-secondary)", lineHeight: 1.4 }}>
                  {t.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Cloud Sync Section */}
      <div className="glass-panel" style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 16 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Cloud size={16} color="var(--accent-hover)" />
            <span className="card-title" style={{ fontSize: 15 }}>Cloud Synchronization</span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            {/* Online / Offline Network Badge */}
            <span 
              className="ui-pill" 
              style={{ 
                color: isOnline ? '#10b981' : '#06b6d4',
                borderColor: isOnline ? 'rgba(16,185,129,0.3)' : 'rgba(6,182,212,0.3)',
                background: isOnline ? 'rgba(16,185,129,0.08)' : 'rgba(6,182,212,0.08)',
                fontWeight: 500,
                fontSize: 11,
                gap: 5
              }}
            >
              {isOnline ? <Wifi size={11} /> : <WifiOff size={11} />}
              <span>{isOnline ? 'Online' : 'Offline'}</span>
            </span>

            {/* Sync State Badge */}
            <span 
              className="ui-pill" 
              style={{ 
                color: status === 'synced' ? '#10b981' : status === 'error' ? '#f43f5e' : status === 'syncing' ? 'var(--accent-ink)' : 'var(--text-secondary)',
                borderColor: status === 'synced' ? 'rgba(16,185,129,0.3)' : status === 'error' ? 'rgba(244,63,94,0.3)' : status === 'syncing' ? 'rgba(46,125,91,0.3)' : 'var(--border-subtle)',
                background: status === 'synced' ? 'rgba(16,185,129,0.08)' : status === 'syncing' ? 'rgba(46,125,91,0.08)' : 'rgba(255,255,255,0.04)',
                fontWeight: 600,
                fontSize: 11
              }}
            >
              {status === 'offline' ? 'LOCAL-ONLY' : status.toUpperCase()}
            </span>
          </div>
        </div>

        {/* Sync Telemetry Bar */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 10, background: "var(--bg-surface-elevated)", padding: "10px 14px", borderRadius: 8, border: "1px solid var(--border-subtle)" }}>
          <div>
            <div className="text-meta" style={{ fontSize: 11 }}>Outbox Queue</div>
            <div style={{ fontSize: 13, fontWeight: 550, color: outboxCount > 0 ? "#06b6d4" : "#10b981", marginTop: 2 }}>
              {outboxCount === 0 ? "0 pending (up to date)" : `${outboxCount} change${outboxCount === 1 ? '' : 's'} queued`}
            </div>
          </div>
          <div>
            <div className="text-meta" style={{ fontSize: 11 }}>Last Cloud Sync</div>
            <div style={{ fontSize: 13, fontWeight: 550, color: "var(--text-primary)", marginTop: 2 }}>
              {lastSyncStr}
            </div>
          </div>
        </div>

        {!hasSupabase ? (
          <div style={{ background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", borderRadius: 8, padding: 14 }}>
            <div style={{ fontSize: 13.5, color: "var(--text-secondary)" }}>
              Sync is running in <strong style={{ color: "var(--text-primary)" }}>Local-Only Mode</strong>. Your data is stored entirely on this device in IndexedDB. No items, tasks, notes, or telemetry leave this browser. To enable cross-device cloud sync, supply Supabase credentials in your environment.
            </div>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {!session ? (
              <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 10, maxWidth: 360 }}>
                <div className="text-secondary" style={{ fontSize: 13 }}>Enter your email to receive a passwordless Magic Link:</div>
                <input 
                  type="email" 
                  placeholder="name@example.com" 
                  value={authEmail} 
                  onChange={e => setAuthEmail(e.target.value)} 
                  required 
                  className="ui-input"
                />
                <button type="submit" className="btn-primary" style={{ padding: "9px 16px" }}>
                  Send Magic Link
                </button>
                {authStatus && <div style={{ fontSize: 12, color: "#06b6d4" }}>{authStatus}</div>}
              </form>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                <div style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                  Signed in as: <strong style={{ color: "var(--text-primary)" }}>{session.user.email}</strong>
                </div>
                
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <button onClick={() => triggerSync()} className="btn-secondary" style={{ gap: 6, fontSize: 12 }}>
                    <RotateCw size={13} />
                    <span>Sync Now</span>
                  </button>
                  <button onClick={handleSignOutOnly} className="btn-ghost" style={{ fontSize: 12 }}>
                    Sign Out
                  </button>
                  <button onClick={handleSignOutAndClear} className="btn-danger" style={{ fontSize: 12 }}>
                    Sign Out & Clear Device
                  </button>
                </div>

                {syncState.schemaMismatch && (
                  <div style={{ marginTop: 8, padding: 14, background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.35)", borderRadius: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#f59e0b", fontWeight: 600, fontSize: 13.5 }}>
                      <AlertTriangle size={15} />
                      <span>Cloud Schema Parity Migration Required</span>
                    </div>
                    <p style={{ color: "var(--text-secondary)", fontSize: 12.5, margin: "6px 0 0 0", lineHeight: 1.5 }}>
                      Your Supabase <code>items</code> table is missing extended columns (<code>priority</code>, <code>completed_at</code>, habit &amp; focus telemetry). Run <code>supabase/migrations/002_item_parity.sql</code> in Supabase SQL Editor. Your items remain safely queued locally in the Outbox.
                    </p>
                  </div>
                )}

                {syncState.pendingConflictResolution && (
                  <div style={{ marginTop: 12, padding: 16, background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.3)", borderRadius: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#8b5cf6", fontWeight: 600, fontSize: 14 }}>
                      <AlertTriangle size={16} />
                      <span>Sync Conflict Detected</span>
                    </div>
                    <p style={{ color: "var(--text-secondary)", fontSize: 13, margin: "8px 0 14px 0" }}>
                      This device has {syncState.conflictCounts.local} items, while your cloud account has {syncState.conflictCounts.remote} items. Choose how to synchronize:
                    </p>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                      <button onClick={() => { resolveConflict('merge'); setStatus('syncing'); }} className="btn-primary" style={{ textAlign: "left", padding: "10px 14px", display: "flex", flexDirection: "column", gap: 2 }}>
                        <span style={{ fontWeight: 600 }}>Merge (Recommended)</span>
                        <span style={{ fontSize: 12, opacity: 0.85, fontWeight: 400 }}>Combines local and cloud records seamlessly using newest timestamp priority without deleting items.</span>
                      </button>
                      <button onClick={() => { resolveConflict('use_cloud'); setStatus('syncing'); }} className="btn-secondary" style={{ textAlign: "left", padding: "10px 14px", display: "flex", flexDirection: "column", gap: 2 }}>
                        <span style={{ fontWeight: 600 }}>Keep Cloud Data</span>
                        <span style={{ fontSize: 12, opacity: 0.85, fontWeight: 400 }}>Saves a safety snapshot of current local data to Dexie, then replaces local workspace with cloud records.</span>
                      </button>
                      <button onClick={() => { resolveConflict('upload'); setStatus('syncing'); }} className="btn-secondary" style={{ textAlign: "left", padding: "10px 14px", display: "flex", flexDirection: "column", gap: 2 }}>
                        <span style={{ fontWeight: 600 }}>Upload Local Changes</span>
                        <span style={{ fontSize: 12, opacity: 0.85, fontWeight: 400 }}>Queues all local workspace items to sync to your cloud account without deleting existing cloud records.</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Backup & Restore Section */}
      <div className="glass-panel" style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Database size={16} color="var(--accent-ink)" />
          <span className="card-title" style={{ fontSize: 15 }}>Full Backup & Restore</span>
        </div>

        <div className="text-secondary" style={{ fontSize: 13 }}>
          Export your entire Sankalp workspace (tasks, notes, projects, metadata) to a standalone portable JSON file.
        </div>
        <div className="text-meta" style={{ fontSize: 11 }}>
          Last backup: {backupDate}
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 4 }}>
          <button onClick={handleExport} className="btn-primary" style={{ gap: 6 }}>
            <Download size={14} />
            <span>Export Workspace JSON</span>
          </button>
          
          <input type="file" accept=".json" style={{ display: "none" }} ref={fileRef} onChange={handleImport} />
          <button onClick={() => fileRef.current?.click()} className="btn-secondary" style={{ gap: 6 }}>
            <Upload size={14} />
            <span>Restore from JSON File</span>
          </button>

          <button 
            onClick={async () => {
              if (window.confirm("Seed starter Sankalp dataset (sample tasks & notes)? This will merge with your current items.")) {
                await seedDefaultData();
              }
            }} 
            className="btn-secondary sankalp-btn-soft" 
            style={{ gap: 6 }}
          >
            <Sparkles size={14} color="var(--accent-ink)" />
            <span>Load Starter Dataset</span>
          </button>
        </div>

        {pendingRestore && (
          <div style={{ marginTop: 12, padding: 16, background: "rgba(244,63,94,0.08)", border: "1px solid rgba(244,63,94,0.3)", borderRadius: 8 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#f43f5e", fontWeight: 600, fontSize: 14 }}>
              <AlertTriangle size={16} />
              <span>Restore Workspace Preview</span>
            </div>
            <p style={{ color: "var(--text-secondary)", fontSize: 13, margin: "8px 0 12px 0" }}>
              Choose whether to merge this backup into your workspace or replace existing data (replacing automatically downloads a current safety backup first).
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(110px, 1fr))", gap: 8, marginBottom: 14 }}>
              <div style={{ background: "var(--bg-surface-elevated)", border: "1px solid var(--border-subtle)", padding: "6px 10px", borderRadius: 6, fontSize: 12 }}>
                <span className="text-tertiary">Total Items:</span> <strong style={{ color: "var(--text-primary)" }}>{pendingRestore.fileItems}</strong>
              </div>
              <div style={{ background: "var(--bg-surface-elevated)", border: "1px solid var(--border-subtle)", padding: "6px 10px", borderRadius: 6, fontSize: 12 }}>
                <span className="text-tertiary">Tasks:</span> <strong style={{ color: "var(--text-primary)" }}>{pendingRestore.fileTasks}</strong>
              </div>
              <div style={{ background: "var(--bg-surface-elevated)", border: "1px solid var(--border-subtle)", padding: "6px 10px", borderRadius: 6, fontSize: 12 }}>
                <span className="text-tertiary">Notes:</span> <strong style={{ color: "var(--text-primary)" }}>{pendingRestore.fileNotes}</strong>
              </div>
              <div style={{ background: "var(--bg-surface-elevated)", border: "1px solid var(--border-subtle)", padding: "6px 10px", borderRadius: 6, fontSize: 12 }}>
                <span className="text-tertiary">Batches:</span> <strong style={{ color: "var(--text-primary)" }}>{pendingRestore.fileBatches}</strong>
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button onClick={() => confirmRestore('merge')} className="btn-primary" style={{ padding: "8px 16px", fontWeight: 600 }}>
                Merge with Existing
              </button>
              <button onClick={() => confirmRestore('replace')} className="btn-danger" style={{ padding: "8px 16px", fontWeight: 600 }}>
                Replace All (Auto-Backup Current)
              </button>
              <button onClick={() => setPendingRestore(null)} className="btn-ghost">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Backup: LocalStorage Utilities & Preferences (sankalp_*) */}
      <div className="glass-panel" style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <ShieldCheck size={16} color="var(--accent-ink)" />
          <span className="card-title" style={{ fontSize: 15 }}>Backup: Preferences &amp; Utility Data (sankalp_*)</span>
        </div>

        <div className="text-secondary" style={{ fontSize: 13 }}>
          Export or restore all local utility data and preferences (<code>sankalp_*</code> keys) as a portable JSON file.
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => {
              const exported = downloadSankalpBackup();
              markBackupCompleted();
              const count = Object.keys(exported.data).length;
              addToast('Backup Exported', `Downloaded ${count} sankalp_* keys.`, 'success');
            }}
            className="btn-primary"
            style={{ gap: 6 }}
          >
            <Download size={14} />
            <span>Export Utility Backup</span>
          </button>

          <input
            type="file"
            accept=".json,application/json"
            style={{ display: "none" }}
            ref={localBackupFileRef}
            onChange={handleLocalBackupFile}
          />
          <button
            type="button"
            onClick={() => localBackupFileRef.current?.click()}
            className="btn-secondary"
            style={{ gap: 6 }}
          >
            <Upload size={14} />
            <span>Import Utility Backup</span>
          </button>
        </div>

        {localBackupError && (
          <div style={{ padding: 12, borderRadius: 8, background: "var(--status-danger-bg)", border: "1px solid var(--status-danger-border)", color: "var(--status-danger-ink)", fontSize: 13 }}>
            {localBackupError}
          </div>
        )}

        {pendingLocalBackup && (
          <div style={{ marginTop: 4, padding: 16, background: "var(--bg-surface-elevated)", border: "1px solid var(--border-default)", borderRadius: 10, display: "flex", flexDirection: "column", gap: 10 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>
              Preview: {pendingLocalBackup.keyCount} sankalp_* keys ready to restore
            </div>
            <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
              Exported at: {new Date(pendingLocalBackup.backup.exportedAt).toLocaleString()} (schema v{pendingLocalBackup.backup.version})
            </div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button type="button" onClick={() => confirmLocalBackupRestore('merge')} className="btn-primary" style={{ padding: "8px 14px", fontSize: 13 }}>
                Merge with Existing
              </button>
              <button type="button" onClick={() => confirmLocalBackupRestore('replace')} className="btn-danger" style={{ padding: "8px 14px", fontSize: 13 }}>
                Replace Existing
              </button>
              <button type="button" onClick={() => setPendingLocalBackup(null)} className="btn-ghost" style={{ padding: "8px 14px", fontSize: 13 }}>
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Automatic Snapshots Section */}
      <div className="glass-panel" style={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 14 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <History size={16} color="#a855f7" />
          <span className="card-title" style={{ fontSize: 15 }}>Automatic Snapshots</span>
        </div>
        <div className="text-secondary" style={{ fontSize: 13 }}>
          Snapshots are captured automatically before every batch import and restore operation.
        </div>

        {snapshots.length === 0 ? (
          <div style={{ color: "var(--text-tertiary)", fontSize: 13, padding: "12px 0" }}>
            No snapshots recorded yet.
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {snapshots.map(s => (
              <div key={s.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", background: "rgba(255,255,255,0.02)", border: "1px solid var(--border-subtle)", padding: "10px 14px", borderRadius: 8 }}>
                <div>
                  <div style={{ fontSize: 13, color: "var(--text-primary)", fontWeight: 500 }}>Import Batch Snapshot</div>
                  <div className="text-meta" style={{ fontSize: 11, marginTop: 2 }}>{new Date(s.timestamp).toLocaleString()}</div>
                </div>
                <button onClick={() => handleRestoreSnapshot(s.id)} className="btn-danger" style={{ fontSize: 11.5, padding: "4px 10px" }}>
                  Undo Batch
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Data Sovereignty, Privacy & Security Posture */}
      <div className="glass-panel" style={{ padding: "22px 26px", display: "flex", flexDirection: "column", gap: 16, border: "1px solid rgba(16, 185, 129, 0.25)", background: "linear-gradient(180deg, rgba(16, 185, 129, 0.03) 0%, var(--bg-surface) 100%)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(16, 185, 129, 0.12)", color: "#10b981", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <ShieldCheck size={18} />
            </div>
            <div>
              <div className="card-title" style={{ fontSize: 15, display: "flex", alignItems: "center", gap: 8 }}>
                <span>Data Sovereignty, Privacy & Security Architecture</span>
                <span className="ui-pill" style={{ fontSize: 10, color: "#10b981", borderColor: "rgba(16, 185, 129, 0.3)" }}>
                  Zero-Telemetry
                </span>
              </div>
              <div className="text-secondary" style={{ fontSize: 12 }}>
                Sankalp is engineered with a strict local-first, privacy-by-design architectural guarantee.
              </div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: "var(--text-tertiary)", fontSize: 11, fontFamily: "var(--font-mono)" }}>
            <Lock size={12} color="#10b981" />
            <span>HTTPS IN TRANSIT • LOCAL BROWSER STORAGE</span>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 12 }}>
          <div style={{ padding: "14px 16px", borderRadius: 10, background: "rgba(255, 255, 255, 0.02)", border: "1px solid var(--border-subtle)", display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 650, color: "var(--text-primary)" }}>
              <CheckCircle2 size={14} color="#10b981" />
              <span>100% Client-Side Storage</span>
            </div>
            <p style={{ margin: 0, fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.5 }}>
              All database records (tasks, notes, pillars, Eisenhower matrix classifications) reside directly in your browser's IndexedDB via Dexie. No data leaves your machine without explicit consent.
            </p>
          </div>

          <div style={{ padding: "14px 16px", borderRadius: 10, background: "rgba(255, 255, 255, 0.02)", border: "1px solid var(--border-subtle)", display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 650, color: "var(--text-primary)" }}>
              <CheckCircle2 size={14} color="#10b981" />
              <span>Zero Tracking & Ad Pixels</span>
            </div>
            <p style={{ margin: 0, fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.5 }}>
              Sankalp contains 0 Google Analytics, 0 Facebook pixels, and 0 third-party telemetry beacons. Your thoughts and daily routines remain strictly private.
            </p>
          </div>

          <div style={{ padding: "14px 16px", borderRadius: 10, background: "rgba(255, 255, 255, 0.02)", border: "1px solid var(--border-subtle)", display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 650, color: "var(--text-primary)" }}>
              <CheckCircle2 size={14} color="#10b981" />
              <span>Row-Level Security (RLS)</span>
            </div>
            <p style={{ margin: 0, fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.5 }}>
              When cloud sync is active, cross-device communications use TLS 1.3 cryptographic pipes with Supabase Postgres Row-Level Security, preventing unauthorized cross-tenant data access.
            </p>
          </div>

          <div style={{ padding: "14px 16px", borderRadius: 10, background: "rgba(255, 255, 255, 0.02)", border: "1px solid var(--border-subtle)", display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 650, color: "var(--text-primary)" }}>
              <CheckCircle2 size={14} color="#10b981" />
              <span>Hardened HTTP Headers</span>
            </div>
            <p style={{ margin: 0, fontSize: 12, color: "var(--text-secondary)", lineHeight: 1.5 }}>
              Protected against clickjacking and MIME-sniffing with Strict-Transport-Security (HSTS 2-year preload), X-Frame-Options: DENY, and restricted browser hardware permissions.
            </p>
          </div>
        </div>
      </div>

      {/* Creator & Community Ecosystem — 2x2 Interactive Social Matrix */}
      <div 
        className="glass-panel" 
        style={{ 
          padding: "24px 28px", 
          display: "flex", 
          flexDirection: "column", 
          gap: 18, 
          border: "1px solid rgba(99, 102, 241, 0.25)", 
          background: "linear-gradient(180deg, rgba(99, 102, 241, 0.03) 0%, var(--bg-surface) 100%)" 
        }}
      >
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: "rgba(99, 102, 241, 0.12)", color: "#6366f1", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Sparkles size={20} />
            </div>
            <div>
              <div className="card-title" style={{ fontSize: 16, display: "flex", alignItems: "center", gap: 8 }}>
                <span>Community &amp; Open-Source Channels</span>
              </div>
              <div className="text-secondary" style={{ fontSize: 13, marginTop: 2 }}>
                Connect across official project channels and community repositories.
              </div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <a 
              href="https://www.instagram.com/prasadofc" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="ui-pill" 
              style={{ fontSize: 11, color: "#cc39a4", borderColor: "rgba(204, 57, 164, 0.3)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 5 }}
            >
              <ExternalLink size={12} />
              <span>Instagram</span>
            </a>
            <a 
              href="https://github.com/PrasadSangale18" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="ui-pill" 
              style={{ fontSize: 11, color: "var(--accent-primary)", borderColor: "var(--border-default)", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 5 }}
            >
              <ExternalLink size={12} />
              <span>GitHub</span>
            </a>
          </div>
        </div>

        <div 
          style={{ 
            display: "grid", 
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", 
            alignItems: "center", 
            gap: 24, 
            padding: "20px 24px", 
            background: "rgba(255, 255, 255, 0.02)", 
            borderRadius: 14, 
            border: "1px solid var(--border-subtle)" 
          }}
        >
          {/* Left: Component Info & Verified Channels */}
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: "var(--text-primary)" }}>
              Interactive 2x2 Social Matrix
            </div>
            <p style={{ margin: 0, fontSize: 12.5, color: "var(--text-secondary)", lineHeight: 1.6 }}>
              Hover over the card cluster to expand the 3D platform tiles. Each tile connects directly to official community and repository channels.
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
              <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 6, background: "rgba(204, 57, 164, 0.12)", color: "#cc39a4", fontWeight: 600 }}>Instagram</span>
              <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 6, background: "rgba(100, 116, 139, 0.12)", color: "var(--text-primary)", fontWeight: 600 }}>GitHub</span>
              <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 6, background: "rgba(41, 182, 246, 0.12)", color: "#29b6f6", fontWeight: 600 }}>Telegram</span>
              <span style={{ fontSize: 11, padding: "3px 8px", borderRadius: 6, background: "rgba(3, 169, 244, 0.12)", color: "#03a9f4", fontWeight: 600 }}>X (Twitter)</span>
            </div>
          </div>

          {/* Right: The Interactive 2x2 SocialGridWidget */}
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "12px 0" }}>
            <SocialGridWidget 
              instagramUrl="https://www.instagram.com/prasadofc"
              githubUrl="https://github.com/PrasadSangale18"
              telegramUrl="https://t.me/prasadofc"
              twitterUrl="https://x.com/prasadofc"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
