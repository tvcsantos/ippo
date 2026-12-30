import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import { z } from 'zod';
import { momentOf } from '../domain/localDate.ts';
import {
  createBackup,
  mergeBackup,
  type Backup,
  type Merge,
} from '../domain/progress/backup.ts';
import { deriveProgress, type Progress } from '../domain/progress/derive.ts';
import {
  progressEventSchema,
  type NewEvent,
  type ProgressEvent,
} from '../domain/progress/events.ts';
import {
  defaultPreferences,
  preferencesSchema,
  type Preferences,
  type PreferenceValues,
} from '../domain/progress/preferences.ts';

interface IppoDatabase extends DBSchema {
  events: { key: string; value: unknown };
  /** Holds "current" preferences, and "device" details that never leave it. */
  preferences: { key: string; value: unknown };
}

const deviceSchema = z.object({
  lastBackupOn: z.iso.date().optional(),
  backupAskedOn: z.iso.date().optional(),
  installHintClosed: z.boolean().optional(),
});
export type DeviceState = z.infer<typeof deviceSchema>;

export interface ProgressSnapshot {
  progress: Progress;
  preferences: Preferences;
  device: DeviceState;
  /** True while a change could not be written to the device. */
  saveFailed: boolean;
}

export interface ProgressStore {
  getSnapshot(): ProgressSnapshot;
  subscribe(listener: () => void): () => void;
  record(event: NewEvent): Promise<void>;
  updatePreferences(change: Partial<PreferenceValues>): Promise<void>;
  updateDevice(change: DeviceState): Promise<void>;
  createBackup(): Backup;
  /** Shows what an import would do, without changing anything. */
  previewImport(backup: Backup): Merge;
  importBackup(backup: Backup): Promise<void>;
  /** Tries again to write everything that could not be saved. */
  retrySaving(): Promise<void>;
  close(): void;
}

function openDatabase(): Promise<IDBPDatabase<IppoDatabase>> {
  return openDB<IppoDatabase>('ippo', 1, {
    upgrade(database) {
      database.createObjectStore('events', { keyPath: 'id' });
      database.createObjectStore('preferences');
    },
  });
}

export async function openProgressStore(
  now: () => Date = () => new Date(),
): Promise<ProgressStore> {
  let db = await openDatabase();
  let closed = false;

  const events = (await db.getAll('events')).flatMap(
    (value): ProgressEvent[] => {
      const result = progressEventSchema.safeParse(value);
      if (!result.success) {
        // It stays on the device in case a later version can read it.
        console.warn('Skipped an unreadable progress event', result.error);
        return [];
      }
      return [result.data];
    },
  );
  const preferences = preferencesSchema.safeParse(
    await db.get('preferences', 'current'),
  );
  const device = deviceSchema.safeParse(await db.get('preferences', 'device'));

  let nextSeq = 0;
  const countSeq = () => {
    nextSeq = events.reduce((max, { seq }) => Math.max(max, seq + 1), nextSeq);
  };
  countSeq();

  let snapshot: ProgressSnapshot = {
    progress: deriveProgress(events),
    preferences: preferences.data ?? defaultPreferences,
    device: device.data ?? {},
    saveFailed: false,
  };
  const listeners = new Set<() => void>();
  function update(change: Partial<ProgressSnapshot>) {
    snapshot = { ...snapshot, ...change };
    listeners.forEach((listener) => {
      listener();
    });
  }

  /** Changes that are not on the device yet. A failed one stays here. */
  const unsaved = {
    events: new Map<string, ProgressEvent>(),
    settings: new Map<'current' | 'device', Preferences | DeviceState>(),
  };

  /**
   * Commits without waiting for each request to finish. Otherwise the browser
   * drops the change if the page closes or reloads in that moment.
   */
  async function write() {
    const batch = [...unsaved.events.values()];
    const settings = [...unsaved.settings];
    const transaction = db.transaction(['events', 'preferences'], 'readwrite');
    const requests = [
      ...batch.map((event) => transaction.objectStore('events').put(event)),
      ...settings.map(([key, value]) =>
        transaction.objectStore('preferences').put(value, key),
      ),
    ];
    transaction.commit();
    await Promise.all([...requests, transaction.done]);

    for (const { id } of batch) unsaved.events.delete(id);
    for (const [key, value] of settings) {
      // Keep it if it changed again in the meantime.
      if (unsaved.settings.get(key) === value) unsaved.settings.delete(key);
    }
  }

  async function save() {
    try {
      try {
        await write();
      } catch (error) {
        if (closed) throw error;
        // Browsers sometimes drop the connection, so open a new one once.
        db.close();
        db = await openDatabase();
        await write();
      }
      if (snapshot.saveFailed) update({ saveFailed: false });
    } catch (error) {
      console.error('Could not save progress', error);
      update({ saveFailed: true });
    }
  }

  return {
    getSnapshot: () => snapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    async record(newEvent) {
      const event = {
        ...newEvent,
        id: createId(),
        ...momentOf(now()),
        seq: nextSeq++,
      } as ProgressEvent;
      events.push(event);
      unsaved.events.set(event.id, event);
      update({ progress: deriveProgress(events) });
      await save();
    },
    async updatePreferences(change) {
      const next = {
        ...snapshot.preferences,
        ...change,
        updatedAt: now().toISOString(),
      };
      unsaved.settings.set('current', next);
      update({ preferences: next });
      await save();
    },
    async updateDevice(change) {
      const next = { ...snapshot.device, ...change };
      unsaved.settings.set('device', next);
      update({ device: next });
      await save();
    },
    createBackup: () =>
      createBackup(events, snapshot.preferences, now().toISOString()),
    previewImport: (backup) =>
      mergeBackup(events, snapshot.preferences, backup),
    async importBackup(backup) {
      const merge = mergeBackup(events, snapshot.preferences, backup);
      events.push(...merge.newEvents);
      countSeq();
      for (const event of merge.newEvents) unsaved.events.set(event.id, event);
      unsaved.settings.set('current', merge.preferences);
      update({ progress: merge.after, preferences: merge.preferences });
      await save();
    },
    retrySaving: save,
    close() {
      closed = true;
      db.close();
    },
  };
}

/** Random ID. Unlike crypto.randomUUID, it also works without HTTPS. */
export function createId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}
