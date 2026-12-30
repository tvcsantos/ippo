import {
  openDB,
  type DBSchema,
  type IDBPObjectStore,
  type StoreNames,
} from 'idb';
import { toLocalDate } from '../domain/localDate.ts';
import { deriveProgress, type Progress } from '../domain/progress/derive.ts';
import {
  progressEventSchema,
  type NewEvent,
  type ProgressEvent,
} from '../domain/progress/events.ts';
import {
  preferencesSchema,
  type Preferences,
} from '../domain/progress/preferences.ts';

interface IppoDatabase extends DBSchema {
  events: { key: string; value: unknown };
  preferences: { key: string; value: unknown };
}

export interface ProgressSnapshot {
  progress: Progress;
  /** Missing until onboarding is finished. */
  preferences: Preferences | undefined;
  /** True when the latest change could not be written to the device. */
  saveFailed: boolean;
}

export interface ProgressStore {
  getSnapshot(): ProgressSnapshot;
  subscribe(listener: () => void): () => void;
  record(event: NewEvent): Promise<void>;
  savePreferences(preferences: Omit<Preferences, 'updatedAt'>): Promise<void>;
  close(): void;
}

export async function openProgressStore(
  now: () => Date = () => new Date(),
): Promise<ProgressStore> {
  const db = await openDB<IppoDatabase>('ippo', 1, {
    upgrade(database) {
      database.createObjectStore('events', { keyPath: 'id' });
      database.createObjectStore('preferences');
    },
  });

  const stored = await db.getAll('events');
  const events = stored.flatMap((value): ProgressEvent[] => {
    const result = progressEventSchema.safeParse(value);
    if (!result.success) {
      // The record stays on the device in case a later version can read it.
      console.warn('Skipped an unreadable progress event', result.error);
      return [];
    }
    return [result.data];
  });
  const preferences = preferencesSchema.safeParse(
    await db.get('preferences', 'current'),
  );

  let nextSeq = events.reduce((max, event) => Math.max(max, event.seq), -1) + 1;
  let snapshot: ProgressSnapshot = {
    progress: deriveProgress(events),
    preferences: preferences.data,
    saveFailed: false,
  };
  const listeners = new Set<() => void>();

  function update(change: Partial<ProgressSnapshot>) {
    snapshot = { ...snapshot, ...change };
    listeners.forEach((listener) => {
      listener();
    });
  }

  /**
   * Commits without waiting for the request to finish. Otherwise the browser
   * drops the change if the page closes or reloads in that moment.
   */
  async function write<Name extends StoreNames<IppoDatabase>>(
    name: Name,
    change: (
      store: IDBPObjectStore<IppoDatabase, [Name], Name, 'readwrite'>,
    ) => Promise<unknown>,
  ) {
    const transaction = db.transaction(name, 'readwrite');
    const request = change(transaction.store);
    transaction.commit();
    await Promise.all([request, transaction.done]);
  }

  async function save(attempt: () => Promise<unknown>) {
    try {
      await attempt();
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
      const instant = now();
      const { timeZone } = Intl.DateTimeFormat().resolvedOptions();
      const event = {
        ...newEvent,
        id: createId(),
        at: instant.toISOString(),
        date: toLocalDate(instant, timeZone),
        seq: nextSeq++,
      } as ProgressEvent;
      events.push(event);
      update({ progress: deriveProgress(events) });
      await save(() => write('events', (store) => store.add(event)));
    },
    async savePreferences(changed) {
      const next = { ...changed, updatedAt: now().toISOString() };
      update({ preferences: next });
      await save(() =>
        write('preferences', (store) => store.put(next, 'current')),
      );
    },
    close: () => {
      db.close();
    },
  };
}

/** Random ID. Unlike crypto.randomUUID, it also works without HTTPS. */
export function createId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}
