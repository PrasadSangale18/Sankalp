import { useState, useRef, useEffect } from 'react';
import type { User } from '../types';
import { 
  Settings, 
  LogOut, 
  Download, 
  Sparkles, 
  ChevronDown,
  Sliders,
  Share2,
  Layers
} from 'lucide-react';

interface UserProfileMenuProps {
  user: User;
  onSignOut: () => void;
  onOpenSettings: () => void;
  onOpenExport: () => void;
  onOpenPrompt: () => void;
  onOpenUtilities?: () => void;
  onOpenArchitecture?: () => void;
}

export const UserProfileMenu = ({
  user,
  onSignOut,
  onOpenSettings,
  onOpenExport,
  onOpenPrompt,
  onOpenUtilities,
  onOpenArchitecture
}: UserProfileMenuProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  const getInitials = (name?: string) => {
    if (!name) return 'PR';
    const trimmed = name.trim();
    const parts = trimmed.split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return trimmed.slice(0, 2).toUpperCase() || 'PR';
  };

  const initials = getInitials(user?.name);

  return (
    <div style={{ position: "relative" }} ref={dropdownRef}>
      {/* Profile Button matching Prahari Header (media_1791975292645.png) */}
      <button
        type="button"
        onClick={() => setIsOpen(prev => !prev)}
        className="flex items-center gap-2 p-0.5 xl:px-2.5 xl:py-1 rounded-xl bg-transparent xl:bg-white xl:dark:bg-[#111827] xl:border xl:border-slate-200 xl:dark:border-white/10 shadow-none xl:shadow-xs hover:border-slate-300 dark:hover:border-white/20 transition-all cursor-pointer outline-none"
        title="Account & System Profile"
      >
        {/* Avatar Badge Nature Green Theme */}
        <div 
          className="w-9 h-9 rounded-xl bg-[#EAF2E8] dark:bg-[#202A21] border border-[#DCE5D8] dark:border-[#303B30] text-[#2E7D5B] dark:text-[#72C68B] text-xs font-bold flex items-center justify-center shrink-0 shadow-xs hover:scale-105 transition-transform"
        >
          {initials}
        </div>

        {/* Name & Subtitle - Desktop Only */}
        <div className="hidden xl:flex flex-col text-left leading-tight pr-1">
          <span className="text-xs font-bold text-slate-900 dark:text-white whitespace-nowrap">
            {user.name || "Prasad Sangale"}
          </span>
          <span className="text-[10px] text-slate-500 dark:text-slate-400 font-medium whitespace-nowrap">
            Executive & Knowledge Lead
          </span>
        </div>

        <ChevronDown size={12} className="hidden xl:block text-slate-400" />
      </button>

      {/* Floating Dropdown Card matching Prahari (media_1791717165817.png) */}
      {isOpen && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 8px)",
            right: 0,
            width: 260,
            background: "var(--bg-surface)",
            border: "1px solid var(--border-default)",
            borderRadius: 14,
            boxShadow: "var(--shadow-modal)",
            zIndex: 90,
            padding: 8,
            display: "flex",
            flexDirection: "column",
            gap: 4,
            animation: "fadeIn 0.15s ease-out"
          }}
        >
          {/* User Details Header */}
          <div 
            style={{
              padding: "10px 12px",
              background: "var(--bg-surface-elevated)",
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 4
            }}
          >
            <div 
              style={{
                width: 34,
                height: 34,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #2E7D5B 0%, #205C43 100%)",
                color: "#ffffff",
                fontSize: 13,
                fontWeight: 700,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0
              }}
            >
              {initials}
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontSize: 13, fontWeight: 650, color: "var(--text-primary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {user.name}
              </div>
              <div style={{ fontSize: 11, color: "var(--text-secondary)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {user.email}
              </div>
              <div 
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: 9,
                  fontWeight: 600,
                  padding: "1px 6px",
                  borderRadius: 4,
                  background: "rgba(46, 125, 91, 0.1)",
                  color: "var(--accent-primary)",
                  border: "1px solid rgba(46, 125, 91, 0.2)",
                  marginTop: 4
                }}
              >
                <span>ID: LIFEOS-EXECUTIVE</span>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <button
            type="button"
            onClick={() => { setIsOpen(false); onOpenExport(); }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              padding: "8px 10px",
              borderRadius: 7,
              background: "transparent",
              border: "none",
              color: "var(--text-secondary)",
              fontSize: 12.5,
              cursor: "pointer",
              textAlign: "left",
              transition: "all 0.12s ease"
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = "var(--bg-surface-hover)";
              e.currentTarget.style.color = "var(--text-primary)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "var(--text-secondary)";
            }}
          >
            <Download size={14} color="var(--accent-primary)" />
            <span>Export & Data Backup</span>
          </button>

          <button
            type="button"
            onClick={() => { setIsOpen(false); onOpenPrompt(); }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              padding: "8px 10px",
              borderRadius: 7,
              background: "transparent",
              border: "none",
              color: "var(--text-secondary)",
              fontSize: 12.5,
              cursor: "pointer",
              textAlign: "left",
              transition: "all 0.12s ease"
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = "var(--bg-surface-hover)";
              e.currentTarget.style.color = "var(--text-primary)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "var(--text-secondary)";
            }}
          >
            <Sparkles size={14} color="#6366f1" />
            <span>Prompt-Wise Decomposition</span>
          </button>

          {onOpenUtilities && (
            <button
              type="button"
              onClick={() => { setIsOpen(false); onOpenUtilities(); }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                padding: "8px 10px",
                borderRadius: 7,
                background: "transparent",
                border: "none",
                color: "var(--text-secondary)",
                fontSize: 12.5,
                cursor: "pointer",
                textAlign: "left",
                transition: "all 0.12s ease"
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = "var(--bg-surface-hover)";
                e.currentTarget.style.color = "var(--text-primary)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = "var(--text-secondary)";
              }}
            >
              <Sliders size={14} color="#8b5cf6" />
              <span>Utilities & Preferences</span>
            </button>
          )}

          {onOpenArchitecture && (
            <button
              type="button"
              onClick={() => { setIsOpen(false); onOpenArchitecture(); }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                padding: "8px 10px",
                borderRadius: 7,
                background: "transparent",
                border: "none",
                color: "var(--text-secondary)",
                fontSize: 12.5,
                cursor: "pointer",
                textAlign: "left",
                transition: "all 0.12s ease"
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = "var(--bg-surface-hover)";
                e.currentTarget.style.color = "var(--text-primary)";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = "transparent";
                e.currentTarget.style.color = "var(--text-secondary)";
              }}
            >
              <Layers size={14} color="#2E7D5B" />
              <span>System Architecture</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => { setIsOpen(false); onOpenSettings(); }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              padding: "8px 10px",
              borderRadius: 7,
              background: "transparent",
              border: "none",
              color: "var(--text-secondary)",
              fontSize: 12.5,
              cursor: "pointer",
              textAlign: "left",
              transition: "all 0.12s ease"
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = "var(--bg-surface-hover)";
              e.currentTarget.style.color = "var(--text-primary)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "var(--text-secondary)";
            }}
          >
            <Share2 size={14} color="#6366f1" />
            <span>Creator & Ecosystem</span>
          </button>

          <button
            type="button"
            onClick={() => { setIsOpen(false); onOpenSettings(); }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              padding: "8px 10px",
              borderRadius: 7,
              background: "transparent",
              border: "none",
              color: "var(--text-secondary)",
              fontSize: 12.5,
              cursor: "pointer",
              textAlign: "left",
              transition: "all 0.12s ease"
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = "var(--bg-surface-hover)";
              e.currentTarget.style.color = "var(--text-primary)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = "transparent";
              e.currentTarget.style.color = "var(--text-secondary)";
            }}
          >
            <Settings size={14} color="var(--text-tertiary)" />
            <span>System Settings</span>
          </button>

          <div style={{ height: 1, background: "var(--border-subtle)", margin: "4px 0" }} />

          {/* Secure Sign Out */}
          <button
            type="button"
            onClick={() => { setIsOpen(false); onSignOut(); }}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 9,
              padding: "8px 10px",
              borderRadius: 7,
              background: "transparent",
              border: "none",
              color: "#f43f5e",
              fontSize: 12.5,
              fontWeight: 500,
              cursor: "pointer",
              textAlign: "left",
              transition: "all 0.12s ease"
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = "rgba(244, 63, 94, 0.08)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = "transparent";
            }}
          >
            <LogOut size={14} />
            <span>Secure Sign Out</span>
          </button>
        </div>
      )}
    </div>
  );
};
