import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Download, LifeBuoy } from 'lucide-react';
import { db } from '../../db';

interface Props {
  children: ReactNode;
  resetKey?: string;
  onReset?: () => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  isExporting: boolean;
  exportSuccess: boolean;
  prevResetKey?: string;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      isExporting: false,
      exportSuccess: false,
      prevResetKey: props.resetKey
    };
  }

  static getDerivedStateFromProps(props: Props, state: State): Partial<State> | null {
    if (props.resetKey !== state.prevResetKey) {
      return state.hasError
        ? { hasError: false, error: null, errorInfo: null, prevResetKey: props.resetKey }
        : { prevResetKey: props.resetKey };
    }
    return null;
  }

  static isChunkError(error: Error | null): boolean {
    const msg = error?.message || '';
    return (
      msg.includes('Failed to fetch dynamically imported module') ||
      msg.includes('error loading dynamically imported module') ||
      msg.includes('Importing a module script failed') ||
      msg.includes('Unable to preload CSS') ||
      msg.includes('Loading chunk')
    );
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    // If the error is a dynamic import failure caused by a deployment chunk update, auto-reload once
    if (ErrorBoundary.isChunkError(error)) {
      const reloadKey = 'sankalp_chunk_autoreload';
      if (typeof window !== 'undefined' && !sessionStorage.getItem(reloadKey)) {
        sessionStorage.setItem(reloadKey, 'true');
        window.location.reload();
        return { hasError: false, error: null };
      }
    }
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Sankalp Uncaught Application Error:', error, errorInfo);
    this.setState({ errorInfo });

    if (ErrorBoundary.isChunkError(error)) {
      const reloadKey = 'sankalp_chunk_autoreload';
      if (typeof window !== 'undefined' && !sessionStorage.getItem(reloadKey)) {
        sessionStorage.setItem(reloadKey, 'true');
        window.location.reload();
      }
    }
  }

  handleReload = () => {
    try {
      sessionStorage.removeItem('sankalp_chunk_autoreload');
    } catch {
      // ignore storage errors
    }
    window.location.reload();
  };

  handleHardReset = async () => {
    try {
      sessionStorage.clear();
      if ('serviceWorker' in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      if ('caches' in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      window.location.href = `${window.location.origin}${window.location.pathname}`;
    } catch {
      window.location.reload();
    }
  };

  handleEmergencyExport = async () => {
    try {
      this.setState({ isExporting: true });
      const items = await db.items.toArray();
      const payload = {
        version: 'emergency-1.0',
        timestamp: new Date().toISOString(),
        itemsCount: items.length,
        items
      };

      const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(payload, null, 2));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', `sankalp-emergency-backup-${new Date().toISOString().slice(0, 10)}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      this.setState({ exportSuccess: true, isExporting: false });
    } catch (err) {
      console.error('Emergency export failed', err);
      this.setState({ isExporting: false });
      alert('Unable to extract local database. Please try reloading the browser.');
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen w-full bg-[var(--bg-canvas)] text-[var(--text-primary)] flex items-center justify-center p-4 sm:p-6 font-sans">
          <div className="max-w-lg w-full bg-[var(--bg-surface)] rounded-3xl border border-[var(--border-default)] p-6 sm:p-8 shadow-[var(--shadow-lg)] space-y-6 text-center">
            
            {/* Header Icon */}
            <div className="w-14 h-14 rounded-2xl bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)] flex items-center justify-center mx-auto shadow-inner">
              <AlertTriangle size={28} strokeWidth={2.2} />
            </div>

            {/* Title & Safeguard Message */}
            <div className="space-y-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)]">
                Data Safeguard Active
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)]">
                Something unexpected occurred
              </h1>
              <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                Your local database and notes are stored securely on your device. You can safely reload the workspace or download an emergency JSON backup below.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[var(--accent-primary)] text-[var(--accent-text)] text-xs font-semibold flex items-center justify-center gap-2 shadow-sm cursor-pointer active:scale-95 transition-all hover:opacity-95"
              >
                <RefreshCw size={14} />
                <span>Reload Application</span>
              </button>

              <button
                type="button"
                onClick={this.handleEmergencyExport}
                disabled={this.state.isExporting}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[var(--bg-surface-elevated)] hover:bg-[var(--bg-surface-hover)] text-[var(--text-primary)] text-xs font-semibold border border-[var(--border-default)] flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all"
              >
                <Download size={14} style={{ color: 'var(--accent-ink)' }} />
                <span>{this.state.isExporting ? 'Exporting...' : this.state.exportSuccess ? 'Backup Downloaded!' : 'Emergency Backup'}</span>
              </button>
            </div>

            {/* Hard Reset Link */}
            <div className="pt-2 text-[11px] text-[var(--text-tertiary)]">
              Still having issues?{' '}
              <button
                type="button"
                onClick={this.handleHardReset}
                className="text-[var(--accent-ink)] underline font-semibold cursor-pointer hover:opacity-80"
              >
                Clear session cache and restart
              </button>
            </div>

            {/* Expandable Technical Details */}
            {this.state.error && (
              <details className="text-left text-[11px] bg-[var(--bg-surface-elevated)] border border-[var(--border-default)] rounded-xl p-3 text-[var(--text-secondary)]">
                <summary className="font-mono font-bold cursor-pointer hover:text-[var(--accent-ink)] flex items-center gap-1.5 select-none">
                  <LifeBuoy size={12} />
                  <span>Technical Diagnostics</span>
                </summary>
                <pre className="mt-2 text-[10px] font-mono overflow-x-auto whitespace-pre-wrap text-rose-600 dark:text-rose-400">
                  {this.state.error.toString()}
                  {this.state.errorInfo?.componentStack}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
