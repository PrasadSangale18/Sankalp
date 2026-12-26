import Dexie from 'dexie';
import type { Table } from 'dexie';
import type { Item, Snapshot, OutboxEntry } from '../types';

export class LifeOSDatabase extends Dexie {
  items!: Table<Item, string>;
  store!: Table<{ key: string; value: any }, string>;
  snapshots!: Table<Snapshot, string>;
  outbox!: Table<OutboxEntry & { ownerId?: string }, number>;
  quarantinedOutbox!: Table<OutboxEntry & { ownerId?: string; quarantinedAt?: number }, number>;
  syncMeta!: Table<{ key: string; value: any }, string>;

  constructor(dbName: string = 'SankalpDB_guest') {
    super(dbName);
    this.version(2).stores({
      items: 'id, type, pillar, quadrant, status, deletedAt, createdAt, updatedAt',
      store: 'key'
    });
    this.version(3).stores({
      items: 'id, type, pillar, quadrant, status, deletedAt, createdAt, updatedAt, *tags'
    }).upgrade(tx => {
      return tx.table('items').toCollection().modify(item => {
        if (!item.tags) item.tags = [];
        if (item.isPrivate === undefined) item.isPrivate = false;
      });
    });
    this.version(4).stores({
      items: 'id, type, pillar, quadrant, status, deletedAt, createdAt, updatedAt, importBatchId, *tags',
      snapshots: 'id'
    });
    this.version(5).stores({
      outbox: '++id, action, createdAt',
      syncMeta: 'key'
    });
    this.version(6).stores({
      outbox: '++id, action, createdAt, ownerId',
      quarantinedOutbox: '++id, action, createdAt, ownerId'
    });
  }
}

let activeDbName = 'SankalpDB_guest';
let activeDbInstance = new LifeOSDatabase(activeDbName);

export function getActiveDbName(): string {
  return activeDbName;
}

export function switchActiveDatabase(userId: string | null): LifeOSDatabase {
  const nextName = userId ? `SankalpDB_${userId}` : 'SankalpDB_guest';
  if (nextName !== activeDbName) {
    try {
      activeDbInstance.close();
    } catch {
      // ignore close errors on uninitialized instances
    }
    activeDbName = nextName;
    activeDbInstance = new LifeOSDatabase(nextName);
  }
  return activeDbInstance;
}

let activeMigrationPromise: Promise<void> | null = null;

export async function migrateLegacyDatabase(targetUserId: string | null): Promise<void> {
  if (activeMigrationPromise) return activeMigrationPromise;
  activeMigrationPromise = (async () => {
    if (typeof window === 'undefined') return;
    try {
    if (window.localStorage.getItem('sankalp_db_migrated_v1') === 'done') return;
    const legacyExists = await Dexie.exists('LifeOSDatabase');
    if (!legacyExists) {
      window.localStorage.setItem('sankalp_db_migrated_v1', 'done');
      return;
    }

    const legacyDb = new LifeOSDatabase('LifeOSDatabase');
    const targetDb = switchActiveDatabase(targetUserId);

    const [items, snapshots, syncMeta, storeEntries, outboxEntries] = await Promise.all([
      legacyDb.items.toArray(),
      legacyDb.snapshots.toArray(),
      legacyDb.syncMeta.toArray(),
      legacyDb.store.toArray(),
      legacyDb.outbox.toArray(),
    ]);

    await targetDb.transaction(
      'rw',
      [targetDb.items, targetDb.snapshots, targetDb.syncMeta, targetDb.store, targetDb.outbox, targetDb.quarantinedOutbox],
      async () => {
        if (items.length > 0) await targetDb.items.bulkPut(items);
        if (snapshots.length > 0) await targetDb.snapshots.bulkPut(snapshots);
        if (syncMeta.length > 0) await targetDb.syncMeta.bulkPut(syncMeta);
        if (storeEntries.length > 0) await targetDb.store.bulkPut(storeEntries);

        if (outboxEntries.length > 0) {
          const lastSyncIdRow = syncMeta.find((m) => m.key === 'lastSyncId');
          const hasLastSync = Boolean(lastSyncIdRow?.value);
          const legacyActiveUser = window.localStorage.getItem('lifeos_active_user');

          if (targetUserId && hasLastSync) {
            await targetDb.outbox.bulkPut(outboxEntries.map((e) => ({ ...e, ownerId: targetUserId })));
          } else if (!hasLastSync && !legacyActiveUser) {
            await targetDb.outbox.bulkPut(outboxEntries.map((e) => ({ ...e, ownerId: 'guest' })));
          } else {
            const now = Date.now();
            await targetDb.quarantinedOutbox.bulkPut(
              outboxEntries.map((e) => ({ ...e, ownerId: 'ambiguous', quarantinedAt: now }))
            );
          }
        }
      }
    );

    const [targetItemCount, targetSnapCount] = await Promise.all([
      targetDb.items.count(),
      targetDb.snapshots.count(),
    ]);
    if (targetItemCount >= items.length && targetSnapCount >= snapshots.length) {
      window.localStorage.setItem('sankalp_db_migrated_v1', 'done');
    }
    legacyDb.close();
  } catch (err) {
    console.warn('Legacy database migration deferred:', err);
  }
  })();
  try {
    await activeMigrationPromise;
  } finally {
    activeMigrationPromise = null;
  }
}

export const db: LifeOSDatabase = new Proxy({} as LifeOSDatabase, {
  get(_target, prop) {
    const value = (activeDbInstance as any)[prop];
    return typeof value === 'function' ? value.bind(activeDbInstance) : value;
  },
});
