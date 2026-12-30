import 'fake-indexeddb/auto';
import { deleteDB, openDB } from 'idb';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { parseBackup } from '../domain/progress/backup.ts';
import { openProgressStore, type ProgressStore } from './progressStore.ts';

let store: ProgressStore | undefined;

async function open() {
  store?.close();
  store = await openProgressStore();
  return store;
}

async function reset() {
  store?.close();
  store = undefined;
  await deleteDB('ippo');
}

beforeEach(reset);
afterEach(async () => {
  vi.restoreAllMocks();
  await reset();
});

const goal = (sessionsPerDay: 1 | 2 | 3) =>
  ({ type: 'goal-changed', sessionsPerDay }) as const;

/** Completes a lesson and returns its session ID. */
async function completeLesson(target: ProgressStore, sessionId: string) {
  await target.record({
    type: 'session-started',
    sessionId,
    language: 'rust',
    mode: 'scratch',
    content: { kind: 'lesson', lessonId: sessionId },
  });
  await target.record({ type: 'session-completed', sessionId });
}

it('restores progress and settings after reopening', async () => {
  const first = await open();
  await first.record(goal(2));
  await first.record(goal(3));
  await first.updatePreferences({
    currentLanguage: 'rust',
    languages: { rust: { mode: 'transition', familiarLanguage: 'kotlin' } },
  });
  await first.updatePreferences({ theme: 'dark' });
  await first.updateDevice({ lastBackupOn: '2026-01-01' });

  const { progress, preferences, device } = (await open()).getSnapshot();
  expect(progress.dailyGoal).toBe(3);
  expect(preferences.languages.rust?.mode).toBe('transition');
  expect(preferences.theme).toBe('dark');
  expect(device).toEqual({ lastBackupOn: '2026-01-01' });
});

it('skips unreadable events but leaves them stored', async () => {
  vi.spyOn(console, 'warn').mockImplementation(() => undefined);
  await (await open()).record(goal(2));
  const db = await openDB('ippo');
  await db.add('events', { id: 'from-the-future', type: 'unknown' });

  expect((await open()).getSnapshot().progress.dailyGoal).toBe(2);
  expect(await db.count('events')).toBe(2);
  db.close();
});

describe('when the device refuses to save', () => {
  it('keeps every change and saves them all later', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const opened = await open();
    const failure = vi
      .spyOn(IDBDatabase.prototype, 'transaction')
      .mockImplementation(() => {
        throw new DOMException('Full', 'QuotaExceededError');
      });
    await completeLesson(opened, 'one');
    expect(opened.getSnapshot()).toMatchObject({ saveFailed: true });
    expect(opened.getSnapshot().progress.completions).toHaveLength(1);

    failure.mockRestore();
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await opened.retrySaving();
    expect(opened.getSnapshot().saveFailed).toBe(false);
    expect((await open()).getSnapshot().progress.completions).toHaveLength(1);
  });

  it('reconnects when the browser drops the connection', async () => {
    const opened = await open();
    const original = Reflect.get(
      IDBDatabase.prototype,
      'transaction',
    ) as IDBDatabase['transaction'];
    vi.spyOn(IDBDatabase.prototype, 'transaction')
      .mockImplementationOnce(() => {
        throw new DOMException('Closing', 'InvalidStateError');
      })
      .mockImplementation(function (this: IDBDatabase, ...args) {
        return original.apply(this, args);
      });
    await opened.record(goal(3));
    expect(opened.getSnapshot().saveFailed).toBe(false);
  });
});

describe('moving progress between devices', () => {
  it('combines two histories without loss or duplicates', async () => {
    const phone = await open();
    await phone.updatePreferences({
      currentLanguage: 'rust',
      languages: { rust: { mode: 'scratch' } },
    });
    await completeLesson(phone, 'shared');
    const shared = JSON.stringify(phone.createBackup());
    await completeLesson(phone, 'phone-only');
    const fromPhone = JSON.stringify(phone.createBackup());

    const load = (text: string) => {
      const parsed = parseBackup(text);
      if (!parsed.ok) throw new Error(parsed.reason);
      return parsed.backup;
    };

    await reset();
    const desktop = await open();
    await desktop.importBackup(load(shared));
    await completeLesson(desktop, 'desktop-only');

    const preview = desktop.previewImport(load(fromPhone));
    expect(preview.before.completions).toHaveLength(2);
    expect(preview.after.completions).toHaveLength(3);
    expect(desktop.getSnapshot().progress.completions).toHaveLength(2);

    await desktop.importBackup(load(fromPhone));
    await desktop.importBackup(load(fromPhone));
    const { progress, preferences } = (await open()).getSnapshot();
    expect([...progress.sessions.keys()].sort()).toEqual([
      'desktop-only',
      'phone-only',
      'shared',
    ]);
    expect(progress.completions).toHaveLength(3);
    expect(preferences.languages.rust?.mode).toBe('scratch');
  });
});
