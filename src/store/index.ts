import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { Item, User } from '../types';
import { db } from '../db';
import { pushToOutbox, syncState } from '../utils/syncEngine';
import { collectSankalpLocalStorage, isBackupEligibleKey } from '../utils/backup';

interface LifeOSState {
  user: User | null;
  items: Item[];
  isLoaded: boolean;
  showPrivate: boolean;
  storageError: string | null;

  // Actions
  setShowPrivate: (val: boolean) => void;
  clearStorageError: () => void;
  init: () => Promise<void>;
  reloadFromDb: () => Promise<void>;
  setUser: (user: User | null) => Promise<void>;
  
  // Generic Item CRUD
  addItem: (item: Omit<Item, 'id' | 'createdAt' | 'updatedAt'>) => Promise<string>;
  updateItem: (id: string, updates: Partial<Item>) => Promise<void>;
  trashItem: (id: string) => Promise<void>;
  restoreItem: (id: string) => Promise<void>;
  hardDeleteItem: (id: string) => Promise<void>;
  
  // Imports
  commitImport: (batchId: string, items: Item[]) => Promise<void>;
  undoImport: (batchId: string) => Promise<void>;

  // Backup & Restore
  exportData: () => Promise<string>;
  importData: (jsonData: string, mode?: 'replace' | 'merge') => Promise<void>;
  
  // Convenience for tasks
  toggleTaskStatus: (id: string) => Promise<void>;

  // Organizer, Tags, Archive & Split
  archiveItem: (id: string) => Promise<void>;
  unarchiveItem: (id: string) => Promise<void>;
  mergeItems: (winnerId: string, loserId: string, mergedData: Partial<Item>) => Promise<void>;
  splitItem: (id: string, parts: string[]) => Promise<string[]>;
  applyCleanup: (id: string, cleanedTitle: string, cleanedBody?: string) => Promise<void>;
  revertCleanup: (id: string) => Promise<void>;
  addTag: (id: string, tag: string) => Promise<void>;
  removeTag: (id: string, tag: string) => Promise<void>;
  toggleItemPrivate: (id: string) => Promise<void>;
  
  // AI Breakdown Subtasks
  commitSubtasks: (parentId: string, subtasks: Array<{ title: string; estMinutes?: number; quadrant?: any; priority?: any; pillar?: any }>, batchId: string) => Promise<string[]>;
  undoSubtasks: (batchId: string) => Promise<void>;

  // Seed default dataset
  seedDefaultData: () => Promise<void>;
  resetToCleanState: () => Promise<void>;
}

let storagePersistenceRequested = false;
function requestStoragePersistenceOnce() {
  if (storagePersistenceRequested) return;
  storagePersistenceRequested = true;
  if (typeof navigator !== 'undefined' && navigator.storage?.persist) {
    navigator.storage.persist().catch(() => {
      // Best-effort durability request; browsers may deny without error
    });
  }
}

export const useStore = create<LifeOSState>((set) => ({
  user: null,
  items: [],
  isLoaded: false,
  showPrivate: true,
  storageError: null,

  setShowPrivate: (val) => set({ showPrivate: val }),
  clearStorageError: () => set({ storageError: null }),

  init: async () => {
    try {
      // Preserve trashed items until explicitly emptied by the user (no silent 30-day auto-purge)
      let items = await db.items.toArray();
      let userRecord: any = null;
      try {
        userRecord = await db.store.get('user');
      } catch (e) {
        console.warn('Could not read user from db.store:', e);
      }

      let storedUser: User | null = null;
      if (userRecord && userRecord.value) {
        storedUser = userRecord.value;
      } else if (typeof window !== 'undefined') {
        try {
          const localStr = localStorage.getItem('lifeos_active_user');
          if (localStr) storedUser = JSON.parse(localStr);
        } catch {}
      }

      // Auto-seed Prasad's life dataset on first run if database is empty (outside unit tests)
      const isTest = typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test';
      const seededFlag = await db.store.get('has_seeded_prasad_lifeos');
      if (!isTest && !seededFlag && items.length === 0) {
        try {
          const { INITIAL_SEED_ITEMS } = await import('../db/seedData');
          const nowTs = Date.now();
          const seedWithIds = INITIAL_SEED_ITEMS.map((item, idx) => ({
            ...item,
            id: uuidv4(),
            createdAt: nowTs - (idx * 60000),
            updatedAt: nowTs - (idx * 60000),
          }));
          await db.items.bulkAdd(seedWithIds);
          await db.store.put({ key: 'has_seeded_prasad_lifeos', value: true });
          items = await db.items.toArray();
        } catch (seedErr) {
          console.warn('Seed data load skipped or failed:', seedErr);
        }
      }

      // Keep pure notes independent without forcing pillar assignment (Body/Mind/Social/Money/Spiritual).

      const defaultUser = isTest 
        ? null 
        : { name: 'Workspace Owner', email: 'local@sankalp.internal' };

      set({
        items,
        user: storedUser || (userRecord === undefined ? defaultUser : null),
        isLoaded: true
      });
    } catch (err) {
      console.error('LifeOS Store init error:', err);
      const isTest = typeof import.meta !== 'undefined' && import.meta.env?.MODE === 'test';
      set({
        isLoaded: true,
        storageError: isTest
          ? null
          : 'Local database (IndexedDB) could not be opened. Changes in this session may not be saved.',
        user: isTest ? null : { name: 'Workspace Owner', email: 'local@sankalp.internal' }
      });
    }
  },

  reloadFromDb: async () => {
    const all = await db.items.toArray();
    set({ items: all });
  },

  seedDefaultData: async () => {
    const { INITIAL_SEED_ITEMS } = await import('../db/seedData');
    const nowTs = Date.now();
    const seedWithIds = INITIAL_SEED_ITEMS.map((item, idx) => ({
      ...item,
      id: uuidv4(),
      createdAt: nowTs - (idx * 60000),
      updatedAt: nowTs - (idx * 60000),
    }));
    await db.items.bulkAdd(seedWithIds);
    await db.store.put({ key: 'has_seeded_prasad_lifeos', value: true });
    const all = await db.items.toArray();
    set({ items: all });
  },

  resetToCleanState: async () => {
    const { INITIAL_SEED_ITEMS } = await import('../db/seedData');
    await db.items.clear();
    try {
      localStorage.removeItem('lifeos_canvas_boards_v3');
    } catch {}
    const nowTs = Date.now();
    const seedWithIds = INITIAL_SEED_ITEMS.map((item, idx) => ({
      ...item,
      id: uuidv4(),
      createdAt: nowTs - (idx * 60000),
      updatedAt: nowTs - (idx * 60000),
    }));
    await db.items.bulkAdd(seedWithIds);
    await db.store.put({ key: 'has_seeded_prasad_lifeos', value: true });
    const all = await db.items.toArray();
    set({ items: all });
  },

  setUser: async (user) => {
    try {
      if (user) {
        await db.store.put({ key: 'user', value: user });
        try {
          localStorage.setItem('lifeos_active_user', JSON.stringify(user));
        } catch {}
      } else {
        await db.store.delete('user');
        try {
          localStorage.removeItem('lifeos_active_user');
        } catch {}
      }
    } catch (err) {
      console.warn('LifeOS db.store user persistence fallback:', err);
      try {
        if (user) localStorage.setItem('lifeos_active_user', JSON.stringify(user));
        else localStorage.removeItem('lifeos_active_user');
      } catch {}
    }
    set({ user });
  },

  addItem: async (itemData) => {
    const newItem: Item = {
      ...itemData,
      id: uuidv4(),
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };
    try {
      await db.items.add(newItem);
      await pushToOutbox('put', newItem);
      requestStoragePersistenceOnce();
      set(state => ({ items: [...state.items, newItem] }));
      return newItem.id;
    } catch (err) {
      console.error('Failed to add item to IndexedDB:', err);
      set({ storageError: 'Unable to save changes to local storage. Your browser storage may be full or restricted.' });
      throw err;
    }
  },

  updateItem: async (id, updates) => {
    try {
      const item = await db.items.get(id);
      if (item) {
        // If toggling to private, and global syncPrivate is OFF, ask to delete cloud copy
        if (updates.isPrivate === true && !item.isPrivate && !syncState.syncPrivate) {
          if (typeof window !== 'undefined' && window.confirm('Delete the cloud copy of this newly private item?')) {
            await pushToOutbox('delete', { id });
          }
        }

        const updated = { ...item, ...updates, updatedAt: Date.now() };
        await db.items.put(updated);
        await pushToOutbox('put', updated);
        requestStoragePersistenceOnce();

        set(state => ({
          items: state.items.map(i => i.id === id ? updated : i)
        }));
      }
    } catch (err) {
      console.error('Failed to update item in IndexedDB:', err);
      set({ storageError: 'Unable to save changes to local storage. Your browser storage may be full or restricted.' });
      throw err;
    }
  },

  trashItem: async (id) => {
    const item = await db.items.get(id);
    if (item) {
      item.deletedAt = Date.now();
      item.updatedAt = Date.now();
      await db.items.put(item);
      await pushToOutbox('put', item);
      set(state => ({
        items: state.items.map(i => i.id === id ? item : i)
      }));
    }
  },

  restoreItem: async (id) => {
    const item = await db.items.get(id);
    if (item) {
      item.deletedAt = undefined;
      item.updatedAt = Date.now();
      await db.items.put(item);
      await pushToOutbox('put', item);
      set(state => ({
        items: state.items.map(i => i.id === id ? item : i)
      }));
    }
  },

  hardDeleteItem: async (id) => {
    await db.items.delete(id);
    await pushToOutbox('delete', { id });
    set(state => ({
      items: state.items.filter(i => i.id !== id)
    }));
  },
  commitImport: async (batchId, newItems) => {
    await db.snapshots.add({ id: batchId, timestamp: Date.now(), items: [] });
    await db.items.bulkAdd(newItems);
    
    // outbox all imported items
    for (const item of newItems) {
      await pushToOutbox('put', item);
    }
    
    set(state => ({ items: [...state.items, ...newItems] }));
  },

  undoImport: async (batchId) => {
    const snap = await db.snapshots.get(batchId);
    if (!snap) return;

    const now = Date.now();
    const restoredItems = Array.isArray(snap.items) ? snap.items : [];
    const restoredIds = new Set(restoredItems.map((i) => i.id));

    await db.transaction('rw', db.items, db.outbox, db.snapshots, async () => {
      const dbItems = await db.items.where('importBatchId').equals(batchId).toArray();
      for (const item of dbItems) {
        if (!restoredIds.has(item.id)) {
          item.deletedAt = now;
          item.updatedAt = now;
          await db.items.put(item);
          await pushToOutbox('put', item);
        }
      }
      if (restoredItems.length > 0) {
        await db.items.bulkPut(restoredItems);
        for (const item of restoredItems) {
          await pushToOutbox('put', item);
        }
      }
      await db.snapshots.delete(batchId);
    });

    const allItems = await db.items.toArray();
    set({ items: allItems });
  },

  toggleTaskStatus: async (id) => {
    const item = await db.items.get(id);
    if (item) {
      const newStatus = item.status === 'done' ? 'todo' : 'done';
      item.status = newStatus;
      item.updatedAt = Date.now();
      if (newStatus === 'done') {
        item.completedAt = Date.now();
      } else {
        delete item.completedAt;
      }
      await db.items.put(item);
      await pushToOutbox('put', item);
      set(state => ({
        items: state.items.map(i => i.id === id ? item : i)
      }));
    }
  },

  exportData: async () => {
    const items = await db.items.toArray();
    const snapshots = await db.snapshots.toArray();
    const moduleState =
      typeof window !== 'undefined' && window.localStorage
        ? collectSankalpLocalStorage(window.localStorage)
        : {};
    return JSON.stringify(
      {
        schema_version: 1,
        exported_at: new Date().toISOString(),
        app: 'Sankalp Life OS',
        items,
        snapshots,
        moduleState,
      },
      null,
      2
    );
  },

  importData: async (jsonData: string, mode: 'replace' | 'merge' = 'replace') => {
    const data = JSON.parse(jsonData);
    const rawItems = Array.isArray(data?.items)
      ? data.items
      : Array.isArray(data?.data?.items)
      ? data.data.items
      : null;

    if (!data || typeof data !== 'object' || !Array.isArray(rawItems)) {
      throw new Error('Invalid backup file: missing items array');
    }

    const nowTs = Date.now();
    const dedupMap = new Map<string, Item>();
    for (const candidate of rawItems) {
      if (
        candidate &&
        typeof candidate === 'object' &&
        typeof (candidate as Item).id === 'string' &&
        (candidate as Item).id.trim().length > 0 &&
        typeof (candidate as Item).title === 'string'
      ) {
        const item = candidate as Item;
        dedupMap.set(item.id, {
          ...item,
          type: item.type || 'task',
          createdAt: typeof item.createdAt === 'number' ? item.createdAt : nowTs,
          updatedAt: typeof item.updatedAt === 'number' ? item.updatedAt : nowTs,
        });
      }
    }
    const dedupedItems = Array.from(dedupMap.values());
    if (rawItems.length > 0 && dedupedItems.length === 0) {
      throw new Error('Invalid backup file: no valid items found');
    }

    const rawSnapshots = Array.isArray(data.snapshots)
      ? data.snapshots
      : Array.isArray(data?.data?.snapshots)
      ? data.data.snapshots
      : [];
    const validSnapshots = rawSnapshots.filter((s: unknown) =>
      Boolean(s && typeof s === 'object' && typeof (s as { id?: unknown }).id === 'string')
    );

    const snapshotTs = Date.now();
    let removedIds: string[] = [];

    await db.transaction('rw', [db.items, db.snapshots], async () => {
      const currentItems = await db.items.toArray();
      if (mode === 'replace') {
        const restoredIds = new Set(dedupedItems.map((i) => i.id));
        removedIds = currentItems.filter((old) => !restoredIds.has(old.id)).map((old) => old.id);
        await db.items.clear();
      }
      if (validSnapshots.length > 0) {
        await db.snapshots.bulkPut(validSnapshots);
      }
      await db.snapshots.put({
        id: `pre-restore-${snapshotTs}`,
        timestamp: snapshotTs,
        items: currentItems
      });
      if (dedupedItems.length > 0) {
        await db.items.bulkPut(dedupedItems);
      }
    });

    for (const removedId of removedIds) {
      await pushToOutbox('delete', { id: removedId });
    }
    for (const item of dedupedItems) {
      await pushToOutbox('put', item);
    }

    const finalItems = await db.items.toArray();
    set({ items: finalItems });

    if (
      typeof window !== 'undefined' &&
      window.localStorage &&
      data.moduleState &&
      typeof data.moduleState === 'object' &&
      !Array.isArray(data.moduleState)
    ) {
      const localBackupSnapshot: Array<[string, string | null]> = [];
      if (mode === 'replace') {
        const existingKeys: string[] = [];
        for (let i = 0; i < window.localStorage.length; i++) {
          const k = window.localStorage.key(i);
          if (k && isBackupEligibleKey(k)) {
            existingKeys.push(k);
          }
        }
        for (const k of existingKeys) {
          localBackupSnapshot.push([k, window.localStorage.getItem(k)]);
          try {
            window.localStorage.removeItem(k);
          } catch {}
        }
      }
      try {
        for (const [key, val] of Object.entries(data.moduleState as Record<string, unknown>)) {
          if (isBackupEligibleKey(key) && typeof val === 'string') {
            if (mode === 'replace' || window.localStorage.getItem(key) === null) {
              window.localStorage.setItem(key, val);
            }
          }
        }
      } catch (err) {
        if (mode === 'replace') {
          for (const [k, prevVal] of localBackupSnapshot) {
            try {
              if (prevVal === null) window.localStorage.removeItem(k);
              else window.localStorage.setItem(k, prevVal);
            } catch {}
          }
        }
        throw err;
      }
    }
  },

  archiveItem: async (id) => {
    await useStore.getState().updateItem(id, { isArchived: true });
  },

  unarchiveItem: async (id) => {
    await useStore.getState().updateItem(id, { isArchived: false });
  },

  mergeItems: async (winnerId, loserId, mergedData) => {
    const store = useStore.getState();
    const pair = await Promise.all([db.items.get(winnerId), db.items.get(loserId)]);
    const validPair = pair.filter((x): x is Item => Boolean(x));
    if (validPair.length > 0) {
      await db.snapshots.put({
        id: `pre-merge-${Date.now()}`,
        timestamp: Date.now(),
        items: validPair,
      });
    }
    await store.updateItem(winnerId, mergedData);
    await store.trashItem(loserId);
  },

  splitItem: async (id, parts) => {
    const store = useStore.getState();
    const item = await db.items.get(id);
    const newIds: string[] = [];
    for (const part of parts) {
      const newId = await store.addItem({
        type: item ? item.type : 'task',
        title: part,
        splitFromId: id,
        pillar: item?.pillar,
        quadrant: item?.quadrant,
        rawText: item?.rawText || item?.title
      });
      newIds.push(newId);
    }
    return newIds;
  },

  applyCleanup: async (id, cleanedTitle, cleanedBody) => {
    const item = await db.items.get(id);
    if (!item) return;
    const rawText = item.rawText ?? item.title;
    const rawBody = item.rawBody !== undefined ? item.rawBody : item.body;
    await useStore.getState().updateItem(id, {
      title: cleanedTitle,
      body: cleanedBody !== undefined ? cleanedBody : item.body,
      cleanedTitle,
      cleanedBody,
      rawText,
      rawBody
    });
  },

  revertCleanup: async (id) => {
    const item = await db.items.get(id);
    if (!item) return;
    await useStore.getState().updateItem(id, {
      title: item.rawText || item.title,
      body: item.rawBody !== undefined ? item.rawBody : item.body,
      cleanedTitle: undefined,
      cleanedBody: undefined
    });
  },

  addTag: async (id, tag) => {
    const item = await db.items.get(id);
    if (item) {
      const currentTags = item.tags || [];
      if (!currentTags.includes(tag)) {
        await useStore.getState().updateItem(id, { tags: [...currentTags, tag] });
      }
    }
  },

  removeTag: async (id, tag) => {
    const item = await db.items.get(id);
    if (item) {
      const currentTags = item.tags || [];
      await useStore.getState().updateItem(id, { tags: currentTags.filter(t => t !== tag) });
    }
  },

  toggleItemPrivate: async (id) => {
    const item = await db.items.get(id);
    if (item) {
      await useStore.getState().updateItem(id, { isPrivate: !item.isPrivate });
    }
  },

  commitSubtasks: async (parentId, subtasks, batchId) => {
    const parent = await db.items.get(parentId);
    const createdIds: string[] = [];
    const createdItems: Item[] = [];
    const now = Date.now();

    for (const sub of subtasks) {
      const newItem: Item = {
        id: uuidv4(),
        type: 'task',
        title: sub.title,
        estMinutes: sub.estMinutes,
        quadrant: sub.quadrant || parent?.quadrant || 'do',
        pillar: sub.pillar || parent?.pillar || 'physical',
        status: 'todo',
        parentId: parentId,
        projectId: parent?.type === 'project' ? parentId : (parent?.projectId || parentId),
        priority: sub.priority || 'normal',
        isPriority: sub.priority === 'critical' || sub.priority === 'high',
        breakdownBatchId: batchId,
        aiReviewed: true,
        createdAt: now,
        updatedAt: now,
      };
      await db.items.add(newItem);
      await pushToOutbox('put', newItem);
      createdIds.push(newItem.id);
      createdItems.push(newItem);
    }

    set(state => ({ items: [...state.items, ...createdItems] }));
    return createdIds;
  },

  undoSubtasks: async (batchId) => {
    const all = await db.items.toArray();
    const toTrash = all.filter(i => i.breakdownBatchId === batchId && !i.deletedAt);
    const now = Date.now();

    for (const item of toTrash) {
      item.deletedAt = now;
      item.updatedAt = now;
      await db.items.put(item);
      await pushToOutbox('put', item);
    }

    set(state => ({
      items: state.items.map(i => (i.breakdownBatchId === batchId && !i.deletedAt) ? { ...i, deletedAt: now } : i)
    }));
  }
}));
