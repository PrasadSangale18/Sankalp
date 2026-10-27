import { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw, Download, LifeBuoy } from 'lucide-react';
import { db } from '../../db';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: ErrorInfo | null;
  isExporting: boolean;
  exportSuccess: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
      isExporting: false,
      exportSuccess: false
    };
  }

  static getDerivedStateFromError(error: Error): Partial<State> {
    // If the error is a dynamic import failure caused by a deployment chunk update, auto-reload once
    const msg = error?.message || '';
    if (
      msg.includes('Failed to fetch dynamically imported module') ||
      msg.includes('error loading dynamically imported module') ||
      msg.includes('Loading chunk')
    ) {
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
    console.error('SANKALP Uncaught Application Error:', error, errorInfo);
    this.setState({ errorInfo });

    const msg = error?.message || '';
    if (
      msg.includes('Failed to fetch dynamically imported module') ||
      msg.includes('error loading dynamically imported module') ||
      msg.includes('Loading chunk')
    ) {
      const reloadKey = 'sankalp_chunk_autoreload';
      if (typeof window !== 'undefined' && !sessionStorage.getItem(reloadKey)) {
        sessionStorage.setItem(reloadKey, 'true');
        window.location.reload();
      }
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  handleHardReset = () => {
    try {
      sessionStorage.clear();
      window.location.href = window.location.origin;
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
        <div className="min-h-screen w-full bg-[#F7F9F6] dark:bg-[#101510] text-[#202820] dark:text-[#F1F5EF] flex items-center justify-center p-4 sm:p-6 font-sans">
          <div className="max-w-lg w-full bg-white dark:bg-[#181F19] rounded-3xl border border-[#E1E8DF] dark:border-[#303B30] p-6 sm:p-8 shadow-[0_12px_40px_rgba(46,125,91,0.08)] dark:shadow-[0_16px_50px_rgba(0,0,0,0.5)] space-y-6 text-center">
            
            {/* Header Icon */}
            <div className="w-14 h-14 rounded-2xl bg-[#EAF2E8] dark:bg-[#243528] text-[#2E7D5B] dark:text-[#72C68B] border border-[#A3B89B]/40 dark:border-[#39845A]/40 flex items-center justify-center mx-auto shadow-inner">
              <AlertTriangle size={28} strokeWidth={2.2} />
            </div>

            {/* Title & Safeguard Message */}
            <div className="space-y-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-mono font-bold uppercase tracking-wider bg-[#EAF2E8] text-[#2E7D5B] dark:bg-[#202A21] dark:text-[#72C68B] border border-[#A3B89B]/40">
                Data Safeguard Active
              </span>
              <h1 className="text-2xl font-black tracking-tight text-[#202820] dark:text-white">
                Something unexpected occurred
              </h1>
              <p className="text-xs sm:text-sm text-[#667166] dark:text-[#A5B0A3] leading-relaxed">
                Your local database and notes are stored securely on your device. You can safely reload the workspace or download an emergency JSON backup below.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#2E7D5B] hover:bg-[#205C43] dark:bg-[#39845A] dark:hover:bg-[#4CAF50] text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm shadow-[#2E7D5B]/30 cursor-pointer active:scale-95 transition-all"
              >
                <RefreshCw size={14} />
                <span>Reload Application</span>
              </button>

              <button
                type="button"
                onClick={this.handleEmergencyExport}
                disabled={this.state.isExporting}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white hover:bg-[#EAF2E8] dark:bg-[#202A21] dark:hover:bg-[#243528] text-[#202820] dark:text-white text-xs font-bold border border-[#E1E8DF] dark:border-[#303B30] flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all"
              >
                <Download size={14} className="text-[#2E7D5B] dark:text-[#72C68B]" />
                <span>{this.state.isExporting ? 'Exporting...' : this.state.exportSuccess ? 'Backup Downloaded!' : 'Emergency Backup'}</span>
              </button>
            </div>

            {/* Hard Reset Link */}
            <div className="pt-2 text-[11px] text-[#667166] dark:text-slate-500">
              Still having issues?{' '}
              <button
                type="button"
                onClick={this.handleHardReset}
                className="text-[#2E7D5B] dark:text-[#72C68B] underline font-semibold cursor-pointer hover:opacity-80"
              >
                Clear session cache and restart
              </button>
            </div>

            {/* Expandable Technical Details */}
            {this.state.error && (
              <details className="text-left text-[11px] bg-[#F7F9F6] dark:bg-[#101510] border border-[#E1E8DF] dark:border-[#303B30] rounded-xl p-3 text-[#667166] dark:text-slate-400">
                <summary className="font-mono font-bold cursor-pointer hover:text-[#2E7D5B] flex items-center gap-1.5 select-none">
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
