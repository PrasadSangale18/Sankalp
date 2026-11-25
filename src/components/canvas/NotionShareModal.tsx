import React, { useState } from 'react';
import { 
  X, 
  Copy, 
  Check, 
  Share2, 
  Users, 
  Code2
} from 'lucide-react';

export interface NotionShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  showCollabCursors: boolean;
  onToggleCollabCursors: (val: boolean) => void;
  rootTitle: string;
}

export const NotionShareModal: React.FC<NotionShareModalProps> = ({
  isOpen,
  onClose,
  showCollabCursors,
  onToggleCollabCursors,
  rootTitle
}) => {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedEmbed, setCopiedEmbed] = useState(false);

  if (!isOpen) return null;

  const shareUrl = `${window.location.origin}/#/mindmap`;
  const embedCode = `<iframe src="${shareUrl}" width="100%" height="600" frameborder="0" allowfullscreen></iframe>`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyEmbed = () => {
    navigator.clipboard.writeText(embedCode);
    setCopiedEmbed(true);
    setTimeout(() => setCopiedEmbed(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-lg bg-white dark:bg-[#181F19] rounded-3xl border border-[#E1E8DF] dark:border-[#303B30] shadow-2xl overflow-hidden flex flex-col animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E1E8DF] dark:border-[#303B30] flex items-center justify-between bg-[#F7F9F6] dark:bg-[#131913]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#2E7D5B]/10 dark:bg-[#72C68B]/10 border border-[#2E7D5B]/20 flex items-center justify-center text-[#2E7D5B] dark:text-[#72C68B]">
              <Share2 size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#202820] dark:text-white flex items-center gap-2">
                <span>Share & Notion Embed</span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#EAF2E8] dark:bg-[#202A21] text-[#2E7D5B] dark:text-[#72C68B]">
                  Live Sync
                </span>
              </h3>
              <p className="text-xs text-[#667166] dark:text-slate-400">
                Share "{rootTitle}" with collaborators or embed directly into Notion
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-[#667166] dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-[#EAF2E8] dark:hover:bg-[#202A21] transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5">
          
          {/* Shareable Link Box */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#667166] dark:text-slate-400">
              Shareable Web Link
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#F7F9F6] dark:bg-[#202A21] border border-[#E1E8DF] dark:border-[#303B30] text-xs font-mono text-[#202820] dark:text-slate-200 outline-none"
              />
              <button
                type="button"
                onClick={handleCopyLink}
                className="flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-[var(--accent-primary)] hover:opacity-95 text-[var(--accent-text)] text-xs font-semibold transition-all cursor-pointer shrink-0"
              >
                {copiedLink ? <Check size={13} /> : <Copy size={13} />}
                <span>{copiedLink ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          </div>

          {/* Notion /embed Snippet */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#667166] dark:text-slate-400">
                <Code2 size={13} />
                <span>Notion /embed Block Snippet</span>
              </label>
              <button
                type="button"
                onClick={handleCopyEmbed}
                className="text-[11px] font-bold text-[#2E7D5B] dark:text-[#72C68B] hover:underline cursor-pointer flex items-center gap-1"
              >
                {copiedEmbed ? <Check size={11} /> : <Copy size={11} />}
                <span>{copiedEmbed ? 'Snippet Copied' : 'Copy Embed Code'}</span>
              </button>
            </div>
            <textarea
              readOnly
              rows={2}
              value={embedCode}
              className="w-full px-3.5 py-2 rounded-xl bg-[#F7F9F6] dark:bg-[#202A21] border border-[#E1E8DF] dark:border-[#303B30] text-xs font-mono text-slate-600 dark:text-slate-400 outline-none resize-none"
            />
            <p className="text-[11px] text-[#667166] dark:text-slate-400">
              In Notion, type <code className="text-[#2E7D5B] dark:text-[#72C68B] font-mono">/embed</code> and paste this URL to display this live interactive Mind Map inside your page.
            </p>
          </div>

          {/* Multiplayer Presence (Mindmap.so Image 3) */}
          <div className="p-4 rounded-2xl bg-[#F7F9F6] dark:bg-[#202A21] border border-[#E1E8DF] dark:border-[#303B30] space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users size={16} className="text-[#2E7D5B] dark:text-[#72C68B]" />
                <div>
                  <div className="text-xs font-bold text-[#202820] dark:text-white">
                    Simulate Live Team Presence
                  </div>
                  <div className="text-[11px] text-[#667166] dark:text-slate-400">
                    Display active collaborator cursors (Glittering Albatross, Superb Grasshopper)
                  </div>
                </div>
              </div>

              <input
                type="checkbox"
                checked={showCollabCursors}
                onChange={(e) => onToggleCollabCursors(e.target.checked)}
                className="w-4 h-4 rounded text-[#2E7D5B] focus:ring-0 cursor-pointer"
              />
            </div>

            {/* Active Presence Avatars */}
            <div className="flex items-center gap-2 pt-2 border-t border-[#E1E8DF] dark:border-[#303B30]">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                Simulated Users:
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-pink-100 text-pink-700 dark:bg-pink-950/40 dark:text-pink-300 font-semibold">
                Glittering Albatross
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 font-semibold">
                Superb Grasshopper
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 font-semibold">
                Adolescent Sheep
              </span>
            </div>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-[#E1E8DF] dark:border-[#303B30] flex items-center justify-end bg-[#F7F9F6] dark:bg-[#131913]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-black dark:hover:bg-slate-200 text-xs font-bold transition-all cursor-pointer"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
export default NotionShareModal;