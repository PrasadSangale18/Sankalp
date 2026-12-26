import { db } from '../db';
import { supabase, hasSupabase } from '../utils/supabaseClient';
import type { Item } from '../types';

export type SyncStatus = 'offline' | 'syncing' | 'synced' | 'error';

// This acts as a background manager, calling back to Zustand or updating DB directly.

const getInitialSyncPrivate = () => {
  if (typeof localStorage !== 'undefined') {
    const val = localStorage.getItem('lifeos_sync_private');
    if (val !== null) return val === 'true';
  }
  return false;
};

export const syncState = {
  status: 'offline' as SyncStatus,
  lastSyncTime: 0,
  lastSyncId: '',
  syncPrivate: getInitialSyncPrivate(),
  errorMsg: '',
  pendingConflictResolution: false,
  schemaMismatch: false,
  conflictCounts: { local: 0, remote: 0 }
};

type NotifyCb = (status: SyncStatus, msg?: string) => void;
let listeners: NotifyCb[] = [];

export function subscribeSync(cb: NotifyCb) {
  listeners.push(cb);
  return () => {
    listeners = listeners.filter(l => l !== cb);
  };
}

export function setSyncPrivate(val: boolean) {
  syncState.syncPrivate = val;
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('lifeos_sync_private', String(val));
  }
  if (val) {
    // Queue all private items
    db.items.filter(i => !!i.isPrivate).toArray().then(privates => {
      privates.forEach(p => pushToOutbox('put', p));
      triggerSync();
    });
  }
}

export function notify(status: SyncStatus, msg?: string) {
  syncState.status = status;
  if (msg) syncState.errorMsg = msg;
  listeners.forEach(cb => cb(status, msg));
}

// Intercept DB writes to populate outbox
export async function pushToOutbox(action: 'put' | 'delete', payload: any) {
  if (!hasSupabase) return; // No outbox if completely local-only

  // If private sync is off, don't outbox private items
  if (!syncState.syncPrivate && payload.isPrivate) return;

  const { getActiveDbName } = await import('../db');
  const ownerId = getActiveDbName().replace(/^SankalpDB_/, '') || 'guest';

  await db.outbox.add({
    action,
    payload,
    createdAt: Date.now(),
    ownerId,
  });

  // Attempt sync asynchronously
  triggerSync();
}

let syncInProgress = false;

export async function resolveConflict(decision: 'merge' | 'upload' | 'use_cloud') {
  syncState.pendingConflictResolution = false;
  
  if (decision === 'use_cloud') {
    // Snapshot local first
    const currentItems = await db.items.toArray();
    await db.snapshots.put({
      id: `pre-sync-wipe-${Date.now()}`,
      timestamp: Date.now(),
      items: currentItems
    });
    // Clear local db completely and reset sync cursor for clean full pull
    await db.items.clear();
    await db.outbox.clear();
    await db.syncMeta.bulkDelete(['lastSyncTime', 'lastSyncId']);
    syncState.lastSyncTime = 0;
    syncState.lastSyncId = '';
  } else if (decision === 'upload') {
    // Push everything to outbox
    const all = await db.items.toArray();
    for (const item of all) {
      if (!item.isPrivate || syncState.syncPrivate) {
        await pushToOutbox('put', item);
      }
    }
  } else if (decision === 'merge') {
    // Merge: push everything, but last-write-wins will naturally handle it
    const all = await db.items.toArray();
    for (const item of all) {
      if (!item.isPrivate || syncState.syncPrivate) {
        await pushToOutbox('put', item);
      }
    }
  }

  await triggerSync();
}

function hasOwn(obj: Record<string, any>, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function pickRemoteOrLocal<K extends keyof Item>(
  remote: Record<string, any>,
  remoteKey: string,
  local: Item | undefined,
  localKey: K
): Item[K] {
  if (hasOwn(remote, remoteKey)) {
    return (remote[remoteKey] ?? undefined) as Item[K];
  }
  return (local ? local[localKey] : undefined) as Item[K];
}

export function serializeItemForRemote(p: Item, userId: string): Record<string, any> {
  return {
    id: p.id,
    user_id: userId,
    type: p.type,
    title: p.title,
    body: p.body,
    raw_text: p.rawText,
    raw_body: p.rawBody ?? null,
    cleaned_title: p.cleanedTitle,
    cleaned_body: p.cleanedBody,
    pillar: p.pillar,
    domain_id: p.domainId,
    quadrant: p.quadrant,
    difficulty: p.difficulty,
    est_minutes: p.estMinutes,
    deadline: p.deadline,
    status: p.status,
    priority: p.priority ?? null,
    completed_at: p.completedAt ?? null,
    project_id: p.projectId,
    goal_id: p.goalId,
    parent_id: p.parentId ?? null,
    delegated_to: p.delegatedTo,
    category: p.category,
    color: p.color,
    pinned: p.pinned ?? false,
    is_favorite: p.isFavorite ?? null,
    notebook_id: p.notebookId ?? null,
    thumbnail_url: p.thumbnailUrl ?? null,
    has_audio: p.hasAudio ?? null,
    audio_duration: p.audioDuration ?? null,
    is_locked: p.isLocked ?? null,
    drawing_data: p.drawingData ?? null,
    author_name: p.authorName ?? null,
    author_avatar: p.authorAvatar ?? null,
    checklists: p.checklists ?? null,
    quote_author: p.quoteAuthor ?? null,
    quote_doodle: p.quoteDoodle ?? null,
    scheduled_start: p.scheduledStart ?? null,
    resistance_reason: p.resistanceReason ?? null,
    micro_starter: p.microStarter ?? null,
    subtasks_list: p.subtasksList ?? null,
    habit_anchor: p.habitAnchor ?? null,
    habit_history: p.habitHistory ?? null,
    habit_streak: p.habitStreak ?? null,
    elastic_minimum: p.elasticMinimum ?? null,
    elastic_days: p.elasticDays ?? null,
    target_date: p.targetDate ?? null,
    is_mvp_pruned: p.isMvpPruned ?? null,
    energy_rating: p.energyRating ?? null,
    mood_sentiment: p.moodSentiment ?? null,
    postponed_count: p.postponedCount ?? null,
    actual_minutes: p.actualMinutes ?? null,
    estimation_multiplier: p.estimationMultiplier ?? null,
    tags: p.tags ?? [],
    links: p.links ?? [],
    is_private: p.isPrivate ?? false,
    split_from_id: p.splitFromId,
    is_archived: p.isArchived ?? false,
    is_priority: p.isPriority ?? false,
    import_batch_id: p.importBatchId,
    breakdown_batch_id: p.breakdownBatchId ?? null,
    ai_reviewed: p.aiReviewed ?? null,
    import_source: p.importSource,
    created_at: p.createdAt,
    updated_at: p.updatedAt,
    deleted_at: p.deletedAt,
  };
}

export function deserializeRemoteItem(remote: Record<string, any>, local?: Item): Item {
  return {
    id: remote.id,
    type: remote.type as Item['type'],
    title: remote.title,
    body: remote.body || undefined,
    rawText: remote.raw_text || undefined,
    rawBody: pickRemoteOrLocal(remote, 'raw_body', local, 'rawBody'),
    cleanedTitle: remote.cleaned_title || undefined,
    cleanedBody: remote.cleaned_body || undefined,
    pillar: remote.pillar || undefined,
    domainId: remote.domain_id || undefined,
    quadrant: remote.quadrant || undefined,
    difficulty: remote.difficulty || undefined,
    estMinutes: remote.est_minutes ?? undefined,
    deadline: remote.deadline ?? undefined,
    status: remote.status || undefined,
    priority: pickRemoteOrLocal(remote, 'priority', local, 'priority'),
    completedAt: pickRemoteOrLocal(remote, 'completed_at', local, 'completedAt'),
    projectId: remote.project_id || undefined,
    goalId: remote.goal_id || undefined,
    parentId: pickRemoteOrLocal(remote, 'parent_id', local, 'parentId'),
    delegatedTo: remote.delegated_to || undefined,
    category: remote.category || undefined,
    color: remote.color || undefined,
    pinned: remote.pinned ?? false,
    isFavorite: pickRemoteOrLocal(remote, 'is_favorite', local, 'isFavorite'),
    notebookId: pickRemoteOrLocal(remote, 'notebook_id', local, 'notebookId'),
    thumbnailUrl: pickRemoteOrLocal(remote, 'thumbnail_url', local, 'thumbnailUrl'),
    hasAudio: pickRemoteOrLocal(remote, 'has_audio', local, 'hasAudio'),
    audioDuration: pickRemoteOrLocal(remote, 'audio_duration', local, 'audioDuration'),
    isLocked: pickRemoteOrLocal(remote, 'is_locked', local, 'isLocked'),
    drawingData: pickRemoteOrLocal(remote, 'drawing_data', local, 'drawingData'),
    authorName: pickRemoteOrLocal(remote, 'author_name', local, 'authorName'),
    authorAvatar: pickRemoteOrLocal(remote, 'author_avatar', local, 'authorAvatar'),
    checklists: pickRemoteOrLocal(remote, 'checklists', local, 'checklists'),
    quoteAuthor: pickRemoteOrLocal(remote, 'quote_author', local, 'quoteAuthor'),
    quoteDoodle: pickRemoteOrLocal(remote, 'quote_doodle', local, 'quoteDoodle'),
    scheduledStart: pickRemoteOrLocal(remote, 'scheduled_start', local, 'scheduledStart'),
    resistanceReason: pickRemoteOrLocal(remote, 'resistance_reason', local, 'resistanceReason'),
    microStarter: pickRemoteOrLocal(remote, 'micro_starter', local, 'microStarter'),
    subtasksList: pickRemoteOrLocal(remote, 'subtasks_list', local, 'subtasksList'),
    habitAnchor: pickRemoteOrLocal(remote, 'habit_anchor', local, 'habitAnchor'),
    habitHistory: pickRemoteOrLocal(remote, 'habit_history', local, 'habitHistory'),
    habitStreak: pickRemoteOrLocal(remote, 'habit_streak', local, 'habitStreak'),
    elasticMinimum: pickRemoteOrLocal(remote, 'elastic_minimum', local, 'elasticMinimum'),
    elasticDays: pickRemoteOrLocal(remote, 'elastic_days', local, 'elasticDays'),
    targetDate: pickRemoteOrLocal(remote, 'target_date', local, 'targetDate'),
    isMvpPruned: pickRemoteOrLocal(remote, 'is_mvp_pruned', local, 'isMvpPruned'),
    energyRating: pickRemoteOrLocal(remote, 'energy_rating', local, 'energyRating'),
    moodSentiment: pickRemoteOrLocal(remote, 'mood_sentiment', local, 'moodSentiment'),
    postponedCount: pickRemoteOrLocal(remote, 'postponed_count', local, 'postponedCount'),
    actualMinutes: pickRemoteOrLocal(remote, 'actual_minutes', local, 'actualMinutes'),
    estimationMultiplier: pickRemoteOrLocal(remote, 'estimation_multiplier', local, 'estimationMultiplier'),
    tags: remote.tags ?? [],
    links: remote.links ?? [],
    isPrivate: remote.is_private ?? false,
    splitFromId: remote.split_from_id || undefined,
    isArchived: remote.is_archived ?? false,
    isPriority: remote.is_priority ?? false,
    importBatchId: remote.import_batch_id || undefined,
    breakdownBatchId: pickRemoteOrLocal(remote, 'breakdown_batch_id', local, 'breakdownBatchId'),
    aiReviewed: pickRemoteOrLocal(remote, 'ai_reviewed', local, 'aiReviewed'),
    importSource: remote.import_source || undefined,
    createdAt: remote.created_at,
    updatedAt: remote.updated_at,
    deletedAt: remote.deleted_at || undefined,
  };
}

export function coalesceOutbox<T extends { id?: number; action: 'put' | 'delete'; payload: any }>(entries: T[]): {
  puts: Item[];
  deletes: string[];
  processedIds: number[];
} {
  const latestByItemId = new Map<string, { action: 'put' | 'delete'; payload: any }>();
  const processedIds: number[] = [];

  for (const entry of entries) {
    if (entry.id !== undefined) processedIds.push(entry.id);
    const itemId = entry.payload?.id;
    if (typeof itemId === 'string' && itemId) {
      latestByItemId.set(itemId, { action: entry.action, payload: entry.payload });
    }
  }

  const puts: Item[] = [];
  const deletes: string[] = [];
  for (const [itemId, op] of latestByItemId.entries()) {
    if (op.action === 'put') {
      puts.push(op.payload as Item);
    } else {
      deletes.push(itemId);
    }
  }
  return { puts, deletes, processedIds };
}

function isSchemaParityError(err: any): boolean {
  const code = String(err?.code || '');
  const msg = String(err?.message || err?.details || err?.hint || '');
  return (
    code === 'PGRST204' ||
    code === '42703' ||
    /Could not find the ['"]?.+['"]? column of ['"]?items['"]?/i.test(msg) ||
    /column .+ of relation ['"]?items['"]? does not exist/i.test(msg)
  );
}

export async function triggerSync() {
  if (!hasSupabase || syncInProgress || syncState.pendingConflictResolution) return;
  const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;
  if (isOnline === false) {
    notify('offline');
    return;
  }

  syncInProgress = true;
  notify('syncing');

  try {
    const sessionRes = await supabase.auth.getSession();
    const session = sessionRes?.data?.session;
    if (!session) {
      notify('offline');
      syncInProgress = false;
      return;
    }

    // 0. First Sign-In Conflict Check
    const metaTime = await db.syncMeta.get('lastSyncTime');
    const lastSyncTime = metaTime ? Number(metaTime.value) : 0;
    const metaId = await db.syncMeta.get('lastSyncId');
    const lastSyncId = metaId ? String(metaId.value) : '';

    if (lastSyncTime === 0 && !lastSyncId) {
      const localCount = await db.items.count();
      if (localCount > 0) {
        // Check if cloud has data
        const { count, error: countError } = await supabase.from('items').select('*', { count: 'exact', head: true });
        if (countError) throw countError;
        
        if (count && count > 0) {
          syncState.pendingConflictResolution = true;
          syncState.conflictCounts = { local: localCount, remote: count };
          notify('synced'); // UI needs to redraw to show the modal
          syncInProgress = false;
          return;
        } else {
          // Empty cloud account on first sign-in: enqueue all eligible local items for initial upload
          const localItems = await db.items.toArray();
          const now = Date.now();
          for (const item of localItems) {
            if (item.isPrivate && !syncState.syncPrivate) continue;
            await db.outbox.add({
              action: 'put',
              payload: item,
              createdAt: now,
              ownerId: session.user.id,
            } as any);
          }
        }
      }
    }

    // 1. Push Outbox (coalesced per item id, strictly scoped to active user)
    const allOutboxItems = await db.outbox.orderBy('createdAt').toArray();
    const outboxItems = allOutboxItems.filter((e: any) => e.ownerId === session.user.id);
    if (outboxItems.length > 0) {
      const { puts, deletes, processedIds } = coalesceOutbox(outboxItems);

      if (puts.length > 0) {
        const sb = supabase as any;
        if (typeof sb.rpc === 'function') {
          for (const p of puts) {
            const payload = serializeItemForRemote(p, session.user.id);
            const mutationId = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
              ? crypto.randomUUID()
              : `${p.id}-${Date.now()}`;
            const { data: rpcRes, error: rpcErr } = await sb.rpc('upsert_item_versioned', {
              p_id: p.id,
              p_payload: payload,
              p_base_version: (p as any).version ?? 1,
              p_client_mutation_id: mutationId,
            });
            if (rpcErr) throw rpcErr;
            if (rpcRes?.status === 'conflict') {
              const conflictCopy: Item = {
                ...p,
                id: typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
                  ? crypto.randomUUID()
                  : `${p.id}-conflict-${Date.now()}`,
                title: p.title ? `${p.title} (Conflict Copy)` : 'Conflict Copy',
                updatedAt: Date.now(),
              };
              await db.items.put(conflictCopy);
              if (!conflictCopy.isPrivate || syncState.syncPrivate) {
                await db.outbox.add({
                  action: 'put',
                  payload: conflictCopy,
                  createdAt: Date.now(),
                  ownerId: session.user.id,
                } as any);
              }
              if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
                window.dispatchEvent(new CustomEvent('lifeos-sync-pull'));
              }
            }
          }
        } else {
          const { error } = await supabase.from('items').upsert(
            puts.map(p => serializeItemForRemote(p, session.user.id))
          );
          if (error) {
            if (isSchemaParityError(error)) {
              syncState.schemaMismatch = true;
              throw new Error(
                'Cloud database schema needs migration 002_item_parity.sql before extended task/habit/goal fields can sync. Local data remains safely queued.'
              );
            }
            throw error;
          }
        }
      }

      if (deletes.length > 0) {
        const nowMs = Date.now();
        const { error: delError } = await supabase
          .from('items')
          .update({ deleted_at: nowMs, updated_at: nowMs })
          .in('id', deletes);
        if (delError) throw delError;
      }

      syncState.schemaMismatch = false;
      if (processedIds.length > 0) {
        await db.outbox.bulkDelete(processedIds);
      }
    } else {
      syncState.schemaMismatch = false;
    }

    // 2. Pull Changes in Pages with Composite Cursor (updated_at, id)
    let hasMore = true;
    let currentLastSyncTime = lastSyncTime;
    let currentLastSyncId = lastSyncId;
    const PAGE_SIZE = 500;
    
    // Get current outbox to never overwrite pending local edits
    const currentOutbox = await db.outbox.toArray();
    const pendingIds = new Set(currentOutbox.map(o => o.payload.id));

    while (hasMore) {
      let query = supabase.from('items').select('*');

      if (currentLastSyncTime === 0 && !currentLastSyncId) {
        // Initial sync from beginning
      } else if (currentLastSyncId) {
        query = query.or(`and(updated_at.eq.${currentLastSyncTime},id.gt.${currentLastSyncId}),updated_at.gt.${currentLastSyncTime}`);
      } else {
        query = query.gt('updated_at', currentLastSyncTime);
      }

      const { data: remoteItems, error: pullError } = await query
        .order('updated_at', { ascending: true })
        .order('id', { ascending: true })
        .limit(PAGE_SIZE);

      if (pullError) throw pullError;

      if (!remoteItems || remoteItems.length === 0) {
        hasMore = false;
        break;
      }

      const localItems = await db.items.bulkGet(remoteItems.map((r: any) => r.id));
      const toPut: Item[] = [];

      for (let i = 0; i < remoteItems.length; i++) {
        const remote = remoteItems[i];
        const local = localItems[i];

        // 4. Conflict rules: local edits waiting in the outbox must NEVER be overwritten by a pull.
        if (pendingIds.has(remote.id)) continue;

        // Use the server's updated_at as the only clock for conflict decisions
        if (local && local.updatedAt >= remote.updated_at) {
          continue; // local is newer or same
        }

        toPut.push(deserializeRemoteItem(remote, local));
      }

      if (toPut.length > 0) {
        await db.items.bulkPut(toPut);
        if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
          window.dispatchEvent(new CustomEvent('lifeos-sync-pull'));
        }
      }

      const lastRemote = remoteItems[remoteItems.length - 1];
      currentLastSyncTime = lastRemote.updated_at;
      currentLastSyncId = lastRemote.id;

      if (remoteItems.length < PAGE_SIZE) {
        hasMore = false;
      }
    }

    if (currentLastSyncTime > lastSyncTime || currentLastSyncId !== lastSyncId) {
      await db.syncMeta.put({ key: 'lastSyncTime', value: currentLastSyncTime });
      await db.syncMeta.put({ key: 'lastSyncId', value: currentLastSyncId });
      syncState.lastSyncTime = currentLastSyncTime;
      syncState.lastSyncId = currentLastSyncId;
    }
    notify('synced');
  } catch (err: any) {
    console.error('Sync error:', err);
    notify('error', err.message);
  } finally {
    syncInProgress = false;
  }
}

let autoSyncIntervalId: ReturnType<typeof setInterval> | null = null;
let isListeningToOnline = false;

export function startAutoSync(): void {
  if (typeof window === 'undefined') return;
  if (!isListeningToOnline) {
    window.addEventListener('online', triggerSync);
    isListeningToOnline = true;
  }
  if (!autoSyncIntervalId) {
    autoSyncIntervalId = setInterval(triggerSync, 30000); // sync every 30s
  }
}

export function stopAutoSync(): void {
  if (typeof window === 'undefined') return;
  if (isListeningToOnline) {
    window.removeEventListener('online', triggerSync);
    isListeningToOnline = false;
  }
  if (autoSyncIntervalId) {
    clearInterval(autoSyncIntervalId);
    autoSyncIntervalId = null;
  }
}

// Automatically sync on online in non-test browser environments
if (typeof window !== 'undefined' && import.meta.env?.MODE !== 'test') {
  startAutoSync();
}

export async function mergeGuestItemsSafely(
  guestItems: Item[],
  targetUserId: string
): Promise<{ mergedCount: number; rekeyedCount: number }> {
  if (guestItems.length === 0) return { mergedCount: 0, rekeyedCount: 0 };

  let rekeyedCount = 0;
  const now = Date.now();

  await db.transaction('rw', db.items, db.outbox, async () => {
    const existingKeys = new Set(await db.items.toCollection().primaryKeys());
    const toInsert: Item[] = [];

    for (const item of guestItems) {
      if (existingKeys.has(item.id)) {
        rekeyedCount++;
        const newId = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID()
          : `${item.id}-guest-${now}-${rekeyedCount}`;
        toInsert.push({
          ...item,
          id: newId,
          title: item.title ? `${item.title} (Guest Copy)` : item.title,
          updatedAt: now,
        });
      } else {
        toInsert.push(item);
      }
    }

    if (toInsert.length > 0) {
      await db.items.bulkPut(toInsert);
      for (const item of toInsert) {
        if (item.isPrivate && !syncState.syncPrivate) continue;
        await db.outbox.add({
          action: 'put',
          payload: item,
          createdAt: now,
          ownerId: targetUserId,
        } as any);
      }
    }
  });

  return { mergedCount: guestItems.length, rekeyedCount };
}
