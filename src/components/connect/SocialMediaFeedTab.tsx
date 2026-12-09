import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  ExternalLink,
  Film,
  Grid,
  Heart,
  Image as ImageIcon,
  LayoutList,
  MessageCircle,
  Pin,
  Play,
  Plus,
  Repeat2,
  Search,
  Sparkles,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import { useToast } from '../common/toastContext';
import { sanitizeHttpUrl } from '../../utils/urlSafety';

export type MediaFormat = 'post' | 'youtube' | 'reel' | 'pin';
export type FeedLayout = 'stream' | 'masonry';
export type FeedFilter = 'all' | 'youtube' | 'reel' | 'post' | 'saved';

export interface SocialMediaItem {
  id: string;
  format: MediaFormat;
  author: string;
  handle: string;
  title?: string;
  caption: string;
  mediaUrl?: string;
  externalUrl?: string;
  tags: string[];
  createdAt: number;
  likes: number;
  liked?: boolean;
  reposts: number;
  reposted?: boolean;
  saved?: boolean;
}

const FEED_STORAGE_KEY = 'sankalp_connect_media_feed_v1';

export function extractYouTubeId(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const m = trimmed.match(re);
    if (m?.[1]) return m[1];
  }
  return null;
}

const DEFAULT_FEED_ITEMS: SocialMediaItem[] = [
  {
    id: 'sm-yt-1',
    format: 'youtube',
    author: 'Andrej Karpathy',
    handle: '@karpathy',
    title: 'Deep Dive into LLMs & Systems Thinking',
    caption: 'High-signal technical breakdown for builders. Watch in focused chunks and capture key takeaways into Mind Notes.',
    externalUrl: 'https://www.youtube.com/watch?v=7xTGNNLPyMI',
    tags: ['AI', 'Systems', 'DeepWork'],
    createdAt: Date.now() - 1000 * 60 * 60 * 3,
    likes: 128,
    reposts: 34,
    saved: true,
  },
  {
    id: 'sm-reel-1',
    format: 'reel',
    author: 'Workspace Owner',
    handle: '@sankalp',
    title: '60s Morning Execution Protocol',
    caption: 'No doomscrolling before your #1 DO block. Hydrate, sunlight, 25m sprint, then review.',
    externalUrl: 'https://www.instagram.com/prasadofc',
    tags: ['Reels', 'Discipline', 'Morning'],
    createdAt: Date.now() - 1000 * 60 * 60 * 8,
    likes: 64,
    reposts: 12,
    saved: false,
  },
  {
    id: 'sm-x-1',
    format: 'post',
    author: 'Workspace Owner',
    handle: '@sankalp',
    caption: 'Your productivity system should feel like a calm cockpit, not a second job. Capture straight to the right pillar, execute one block at a time, and protect your attention.',
    tags: ['LifeOS', 'Focus', 'BuildInPublic'],
    createdAt: Date.now() - 1000 * 60 * 60 * 14,
    likes: 92,
    reposts: 21,
    saved: true,
  },
  {
    id: 'sm-pin-1',
    format: 'pin',
    author: 'Sankalp Visual Vault',
    handle: '@sankalp',
    title: 'Charcoal & Emerald Workspace Aesthetic',
    caption: 'Minimalist graphite desk setup, neutral surfaces, zero visual clutter, and clean typography.',
    tags: ['Workspace', 'Minimalism', 'Pinterest'],
    createdAt: Date.now() - 1000 * 60 * 60 * 24,
    likes: 47,
    reposts: 9,
    saved: true,
  },
];

function safeLoadFeed(): SocialMediaItem[] {
  try {
    const raw = localStorage.getItem(FEED_STORAGE_KEY);
    if (!raw) return DEFAULT_FEED_ITEMS;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_FEED_ITEMS;
  } catch {
    return DEFAULT_FEED_ITEMS;
  }
}

interface SocialMediaFeedTabProps {
  displayName: string;
  initials: string;
  isPublicPreview: boolean;
}

export const SocialMediaFeedTab: React.FC<SocialMediaFeedTabProps> = ({
  displayName,
  initials,
  isPublicPreview,
}) => {
  const { addToast } = useToast();
  const [items, setItems] = useState<SocialMediaItem[]>(safeLoadFeed);
  const [layout, setLayout] = useState<FeedLayout>('stream');
  const [filter, setFilter] = useState<FeedFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);

  // Composer state
  const [showComposer, setShowComposer] = useState(false);
  const [format, setFormat] = useState<MediaFormat>('post');
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [externalUrl, setExternalUrl] = useState('');
  const [mediaUrl, setMediaUrl] = useState('');
  const [tagsInput, setTagsInput] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(FEED_STORAGE_KEY, JSON.stringify(items));
    } catch {}
  }, [items]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      if (filter === 'saved' && !item.saved) return false;
      if (filter === 'youtube' && item.format !== 'youtube') return false;
      if (filter === 'reel' && item.format !== 'reel') return false;
      if (filter === 'post' && item.format !== 'post' && item.format !== 'pin') return false;

      if (!q) return true;
      return (
        (item.title || '').toLowerCase().includes(q) ||
        item.caption.toLowerCase().includes(q) ||
        item.author.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [items, filter, searchQuery]);

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!caption.trim() && !title.trim() && !externalUrl.trim()) return;
    const handleSlug = displayName.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'sankalp';
    const parsedTags = tagsInput
      .split(',')
      .map((t) => t.trim().replace(/^#/, ''))
      .filter(Boolean);

    const safeExternalUrl = sanitizeHttpUrl(externalUrl);
    const safeMediaUrl = sanitizeHttpUrl(mediaUrl);
    if ((externalUrl.trim() && !safeExternalUrl) || (mediaUrl.trim() && !safeMediaUrl)) {
      addToast('Invalid URL', 'Only valid http(s) links are permitted in the Social Hub.', 'warning');
      return;
    }

    const newItem: SocialMediaItem = {
      id: `sm-${Date.now()}`,
      format,
      author: displayName,
      handle: `@${handleSlug}`,
      title: title.trim() || undefined,
      caption: caption.trim() || title.trim() || 'Shared media link',
      externalUrl: safeExternalUrl,
      mediaUrl: safeMediaUrl,
      tags: parsedTags.length > 0 ? parsedTags : [format === 'youtube' ? 'YouTube' : format === 'reel' ? 'Reels' : format === 'pin' ? 'Pin' : 'Post'],
      createdAt: Date.now(),
      likes: 1,
      liked: true,
      reposts: 0,
      saved: format === 'pin',
    };

    setItems((prev) => [newItem, ...prev]);
    setTitle('');
    setCaption('');
    setExternalUrl('');
    setMediaUrl('');
    setTagsInput('');
    setShowComposer(false);
    addToast('Published to Social Feed', `Added ${format.toUpperCase()} item to your Social Hub.`, 'success');
  };

  const toggleLike = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, liked: !item.liked, likes: item.liked ? Math.max(0, item.likes - 1) : item.likes + 1 }
          : item
      )
    );
  };

  const toggleRepost = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, reposted: !item.reposted, reposts: item.reposted ? Math.max(0, item.reposts - 1) : item.reposts + 1 }
          : item
      )
    );
  };

  const toggleSave = (id: string) => {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, saved: !item.saved } : item)));
  };

  const deleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const formatBadge = (fmt: MediaFormat) => {
    switch (fmt) {
      case 'youtube':
        return { label: 'YouTube', cls: 'bg-red-500/12 text-red-500 border-red-500/25', Icon: Video };
      case 'reel':
        return { label: 'IG Reel', cls: 'bg-pink-500/12 text-pink-500 border-pink-500/25', Icon: Film };
      case 'pin':
        return { label: 'Pinterest Pin', cls: 'bg-amber-500/12 text-amber-500 border-amber-500/25', Icon: Pin };
      default:
        return { label: 'X / IG Post', cls: 'bg-sky-500/12 text-sky-500 border-sky-500/25', Icon: MessageCircle };
    }
  };

  const formatTimeAgo = (ts: number) => {
    const hrs = Math.max(1, Math.floor((Date.now() - ts) / (1000 * 60 * 60)));
    if (hrs < 24) return `${hrs}h`;
    return `${Math.floor(hrs / 24)}d`;
  };

  return (
    <div className="space-y-4">
      {/* Top Toolbar: Filter Pills + Search + Layout Switcher + New Post */}
      <div className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 lg:pb-0">
          {(
            [
              { id: 'all', label: 'All Feed' },
              { id: 'youtube', label: 'YouTube' },
              { id: 'reel', label: 'Reels' },
              { id: 'post', label: 'IG & X Posts' },
              { id: 'saved', label: 'Saved Pins' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                filter === f.id
                  ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] shadow-xs'
                  : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px]">
            <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search videos, reels, posts, #tags..."
              aria-label="Search social feed"
              className="ui-input w-full pl-9 pr-3 h-8 text-xs"
            />
          </div>

          {/* IG/X Stream vs Pinterest Masonry Switcher */}
          <div
            className="inline-flex items-center p-0.5 rounded-xl bg-[var(--bg-surface-elevated)] border border-[var(--border-default)]"
            role="group"
            aria-label="Feed layout"
          >
            <button
              type="button"
              onClick={() => setLayout('stream')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
                layout === 'stream'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              title="Instagram + X Feed Stream"
            >
              <LayoutList size={13} />
              <span>Feed</span>
            </button>
            <button
              type="button"
              onClick={() => setLayout('masonry')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 cursor-pointer transition-all ${
                layout === 'masonry'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
              title="Pinterest Masonry Pinboard"
            >
              <Grid size={13} />
              <span>Pins</span>
            </button>
          </div>

          {!isPublicPreview && (
            <button
              type="button"
              onClick={() => setShowComposer((v) => !v)}
              className="px-3 h-8 rounded-xl sankalp-btn-primary text-xs font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {showComposer ? <X size={13} /> : <Plus size={13} />}
              <span>{showComposer ? 'Close' : 'Add Media / Post'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Composer Card */}
      {showComposer && !isPublicPreview && (
        <form
          onSubmit={handlePublish}
          className="p-4 rounded-2xl bg-[var(--bg-surface)] border border-[var(--accent-border)] shadow-sm space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--accent-ink)] flex items-center gap-1.5">
              <Sparkles size={13} />
              Publish to Social Hub
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'post', label: 'IG / X Post' },
                  { id: 'youtube', label: 'YouTube Video' },
                  { id: 'reel', label: 'IG Reel' },
                  { id: 'pin', label: 'Pinterest Pin' },
                ] as const
              ).map((fmt) => (
                <button
                  key={fmt.id}
                  type="button"
                  onClick={() => setFormat(fmt.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer border transition-all ${
                    format === fmt.id
                      ? 'bg-[var(--accent-primary)] text-[var(--accent-text)] border-transparent'
                      : 'bg-[var(--bg-surface-elevated)] text-[var(--text-secondary)] border-[var(--border-default)]'
                  }`}
                >
                  {fmt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={format === 'youtube' ? 'Video title...' : format === 'reel' ? 'Reel title...' : 'Headline (optional)...'}
              className="ui-input text-xs h-9"
            />
            <input
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              placeholder={format === 'youtube' ? 'YouTube URL (youtube.com/watch?v=...)' : 'Reel / Post / Pin URL (optional)'}
              className="ui-input text-xs h-9"
            />
          </div>

          <textarea
            rows={2}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write your X-style thought, IG caption, or key takeaway..."
            className="ui-input w-full text-xs p-2.5"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
            <input
              value={mediaUrl}
              onChange={(e) => setMediaUrl(e.target.value)}
              placeholder="Optional image/thumbnail URL (https://...)"
              className="ui-input text-xs h-9"
            />
            <input
              value={tagsInput}
              onChange={(e) => setTagsInput(e.target.value)}
              placeholder="Tags comma-separated (e.g. AI, Fitness, Design)"
              className="ui-input text-xs h-9"
            />
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-4 py-2 rounded-xl sankalp-btn-primary text-xs font-bold cursor-pointer"
            >
              Publish Now
            </button>
          </div>
        </form>
      )}

      {/* Feed Items: Stream (IG + X) or Masonry (Pinterest) */}
      <div
        className={
          layout === 'masonry'
            ? 'columns-1 sm:columns-2 lg:columns-3 gap-4 space-y-4'
            : 'grid grid-cols-1 md:grid-cols-2 gap-4'
        }
      >
        {filteredItems.map((item) => {
          const badge = formatBadge(item.format);
          const BadgeIcon = badge.Icon;
          const safeExternalUrl = sanitizeHttpUrl(item.externalUrl);
          const safeMediaUrl = sanitizeHttpUrl(item.mediaUrl);
          const ytId = item.format === 'youtube' ? extractYouTubeId(safeExternalUrl) : null;
          const isPlaying = playingVideoId === item.id;
          const thumbSrc =
            safeMediaUrl || (ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : undefined);

          return (
            <article
              key={item.id}
              className={`rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-default)] overflow-hidden flex flex-col justify-between transition-colors hover:border-[var(--border-strong)] ${
                layout === 'masonry' ? 'break-inside-avoid mb-4' : ''
              }`}
            >
              {/* Author Header (X / IG style) */}
              <div className="px-4 pt-3.5 pb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-[var(--accent-bg)] text-[var(--accent-ink)] border border-[var(--accent-border)] flex items-center justify-center text-xs font-bold shrink-0">
                    {item.author === displayName
                      ? initials
                      : item.author
                          .split(/\s+/)
                          .map((p) => p[0])
                          .join('')
                          .slice(0, 2)
                          .toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-[var(--text-primary)] truncate">{item.author}</span>
                      <span className="text-[11px] text-[var(--text-tertiary)] truncate">{item.handle}</span>
                      <span className="text-[10px] text-[var(--text-tertiary)]">· {formatTimeAgo(item.createdAt)}</span>
                    </div>
                  </div>
                </div>

                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border flex items-center gap-1 shrink-0 ${badge.cls}`}
                >
                  <BadgeIcon size={10} />
                  <span>{badge.label}</span>
                </span>
              </div>

              {/* Media Preview: YouTube Player / Reel Card / Pin Image */}
              {ytId && (
                <div className="mx-4 mt-1 rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-black/90 aspect-video relative">
                  {isPlaying ? (
                    <iframe
                      title={item.title || 'YouTube Video'}
                      src={`https://www.youtube-nocookie.com/embed/${ytId}?autoplay=1`}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => setPlayingVideoId(item.id)}
                      className="w-full h-full relative group cursor-pointer block"
                      aria-label={`Play ${item.title || 'YouTube video'}`}
                    >
                      {thumbSrc && (
                        <img
                          src={thumbSrc}
                          alt={item.title || 'YouTube video thumbnail'}
                          className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
                          loading="lazy"
                        />
                      )}
                      <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                        <span className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                          <Play size={20} className="fill-current ml-0.5" />
                        </span>
                      </div>
                    </button>
                  )}
                </div>
              )}

              {!ytId && thumbSrc && (
                <div className="mx-4 mt-1 rounded-xl overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] max-h-72">
                  <img
                    src={thumbSrc}
                    alt={item.title || 'Social post visual'}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              )}

              {item.format === 'reel' && !thumbSrc && (
                <div className="mx-4 mt-1 p-4 rounded-xl border border-pink-500/20 bg-gradient-to-br from-pink-500/10 via-[var(--bg-surface-elevated)] to-purple-500/10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-pink-500/20 text-pink-400 flex items-center justify-center shrink-0">
                      <Film size={18} />
                    </div>
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-[var(--text-primary)] truncate">{item.title || 'Instagram Reel'}</div>
                      <div className="text-[10.5px] text-[var(--text-secondary)]">Short-form vertical clip</div>
                    </div>
                  </div>
                  {safeExternalUrl && (
                    <a
                      href={safeExternalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-2.5 py-1.5 rounded-lg bg-pink-500 text-white text-[11px] font-bold flex items-center gap-1 shrink-0 hover:opacity-90"
                    >
                      <Play size={11} className="fill-current" />
                      <span>Watch</span>
                    </a>
                  )}
                </div>
              )}

              {item.format === 'pin' && !thumbSrc && (
                <div className="mx-4 mt-1 p-4 rounded-xl border border-amber-500/20 bg-gradient-to-br from-amber-500/10 via-[var(--bg-surface-elevated)] to-emerald-500/10 flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
                    <ImageIcon size={18} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--text-primary)] truncate">{item.title || 'Visual Pin'}</div>
                    <div className="text-[10.5px] text-[var(--text-secondary)]">Pinterest-style inspiration card</div>
                  </div>
                </div>
              )}

              {/* Content Body */}
              <div className="px-4 py-3 space-y-2 flex-1">
                {item.title && item.format !== 'reel' && item.format !== 'pin' && (
                  <h4 className="text-sm font-bold text-[var(--text-primary)] leading-snug">{item.title}</h4>
                )}
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">
                  {item.caption}
                </p>

                {item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {item.tags.map((tag) => (
                      <span
                        key={tag}
                        className="text-[10.5px] font-mono px-2 py-0.5 rounded-md bg-[var(--bg-surface-elevated)] text-[var(--accent-ink)] border border-[var(--border-subtle)]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Footer Actions: Like (IG) + Repost (X) + Save Pin (Pinterest) + Open Link */}
              <div className="px-4 py-2.5 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => toggleLike(item.id)}
                    className={`flex items-center gap-1 cursor-pointer transition-colors ${
                      item.liked ? 'text-rose-500 font-semibold' : 'text-[var(--text-secondary)] hover:text-rose-500'
                    }`}
                    aria-label="Like post"
                  >
                    <Heart size={14} className={item.liked ? 'fill-current' : ''} />
                    <span className="font-mono text-[11px]">{item.likes}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleRepost(item.id)}
                    className={`flex items-center gap-1 cursor-pointer transition-colors ${
                      item.reposted ? 'text-emerald-500 font-semibold' : 'text-[var(--text-secondary)] hover:text-emerald-500'
                    }`}
                    aria-label="Repost"
                  >
                    <Repeat2 size={14} />
                    <span className="font-mono text-[11px]">{item.reposts}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleSave(item.id)}
                    className={`flex items-center gap-1 cursor-pointer transition-colors ${
                      item.saved ? 'text-amber-500 font-semibold' : 'text-[var(--text-secondary)] hover:text-amber-500'
                    }`}
                    aria-label="Save pin"
                    title={item.saved ? 'Saved to Pins' : 'Save Pin'}
                  >
                    <Bookmark size={14} className={item.saved ? 'fill-current' : ''} />
                    <span className="text-[11px]">{item.saved ? 'Pinned' : 'Pin'}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  {safeExternalUrl && (
                    <a
                      href={safeExternalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[11px] font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1"
                      title="Open original link"
                    >
                      <ExternalLink size={12} />
                      <span>Open</span>
                    </a>
                  )}
                  {!isPublicPreview && (
                    <button
                      type="button"
                      onClick={() => deleteItem(item.id)}
                      className="text-[var(--text-tertiary)] hover:text-rose-500 cursor-pointer p-1"
                      title="Remove from feed"
                      aria-label="Delete post"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>

      {filteredItems.length === 0 && (
        <div className="p-10 text-center rounded-2xl bg-[var(--bg-surface)] border border-dashed border-[var(--border-default)] text-xs text-[var(--text-tertiary)]">
          No matching videos, reels, posts, or pins found. Try clearing your filter or add a new one.
        </div>
      )}
    </div>
  );
};
