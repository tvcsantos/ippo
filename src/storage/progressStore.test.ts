import 'fake-indexeddb/auto';
import { deleteDB, openDB } from 'idb';
import { afterEach, expect, it, vi } from 'vitest';
import { openProgressStore, type ProgressStore } from './progressStore.ts';

let store: ProgressStore | undefined;

async function open() {
  store?.close();
  store = await openProgressStore();
  return store;
}

afterEach(async () => {
  vi.restoreAllMocks();
  store?.close();
  store = undefined;
  await deleteDB('ippo');
});

it('restores progress and preferences after reopening', async () => {
  const first = await open();
  await first.record({ type: 'goal-changed', sessionsPerDay: 2 });
  await first.record({ type: 'goal-changed', sessionsPerDay: 3 });
  await first.savePreferences({
    currentLanguage: 'rust',
    languages: { rust: { mode: 'transition', familiarLanguage: 'kotlin' } },
  });

  const { progress, preferences } = (await open()).getSnapshot();
  expect(progress.dailyGoal).toBe(3);
  expect(preferences?.languages.rust?.mode).toBe('transition');
});

it('skips unreadable events but leaves them stored', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  await (await open()).record({ type: 'goal-changed', sessionsPerDay: 2 });
  const db = await openDB('ippo');
  await db.add('events', { id: 'from-the-future', type: 'unknown' });

  expect((await open()).getSnapshot().progress.dailyGoal).toBe(2);
  expect(await db.count('events')).toBe(2);
  db.close();
});

it('reports when a change could not be saved', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const opened = await open();
  opened.close();
  await opened.record({ type: 'goal-changed', sessionsPerDay: 2 });

  expect(opened.getSnapshot()).toMatchObject({
    saveFailed: true,
    progress: { dailyGoal: 2 },
  });
});
