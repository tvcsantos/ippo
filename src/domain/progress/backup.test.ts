import { describe, expect, it } from 'vitest';
import { Learner } from '../../../tests/support/learner.ts';
import {
  createBackup,
  mergeBackup,
  parseBackup,
  shouldSuggestBackup,
} from './backup.ts';
import { defaultPreferences } from './preferences.ts';

const preferences = (day: number, languages: string[], theme = 'light') => ({
  ...defaultPreferences,
  currentLanguage: languages[0] ?? '',
  updatedAt: `2026-01-0${day}T00:00:00.000Z`,
  theme: theme as 'light' | 'dark',
  languages: Object.fromEntries(
    languages.map((id) => [id, { mode: 'scratch' as const }]),
  ),
});
const { events } = new Learner().lesson('one', [{ exercise: 'one/easy' }]);
const backup = createBackup(
  events,
  preferences(2, ['rust'], 'dark'),
  '2026-01-02T00:00:00.000Z',
);

describe('reading a backup', () => {
  it('restores exactly what was exported', () => {
    expect(parseBackup(JSON.stringify(backup))).toEqual({ ok: true, backup });
  });

  it.each([
    ['not json', 'not-a-backup'],
    ['{"format":"other","version":1}', 'not-a-backup'],
    [JSON.stringify({ ...backup, version: 2 }), 'newer-version'],
    [JSON.stringify({ ...backup, events: [{ id: 'x' }] }), 'damaged'],
    [JSON.stringify({ ...backup, preferences: {} }), 'damaged'],
  ])('refuses %.40s', (text, reason) => {
    expect(parseBackup(text)).toEqual({ ok: false, reason });
  });
});

describe('merging preferences', () => {
  it('lets the latest change win and keeps every language', () => {
    const newer = mergeBackup([], preferences(1, ['go']), backup);
    expect(newer.preferences.theme).toBe('dark');
    expect(Object.keys(newer.preferences.languages)).toEqual(['go', 'rust']);
    const older = mergeBackup([], preferences(3, ['go']), backup);
    expect(older.preferences.theme).toBe('light');
    expect(Object.keys(older.preferences.languages)).toEqual(['rust', 'go']);
  });

  it('restores the settings on a device without a course', () => {
    const { preferences: merged } = mergeBackup(
      [],
      { ...preferences(3, []), locale: 'pt-PT' },
      backup,
    );
    expect(merged.currentLanguage).toBe('rust');
    expect(merged.theme).toBe('dark');
  });

  it('ignores a language from a newer version', () => {
    const text = JSON.stringify({
      ...backup,
      preferences: { ...backup.preferences, locale: 'xx' },
    });
    expect(parseBackup(text)).toMatchObject({ ok: true });
  });
});

describe('backup suggestions', () => {
  const learner = new Learner();
  for (let i = 0; i < 5; i++) learner.lesson('one').wait(1);
  const { progress } = learner;

  it('waits until there is something to lose', () => {
    const few = new Learner().lesson('one').progress;
    expect(shouldSuggestBackup(few, '2026-01-10', undefined, undefined)).toBe(
      false,
    );
    expect(
      shouldSuggestBackup(progress, '2026-01-10', undefined, undefined),
    ).toBe(true);
  });

  it('counts only sessions since the last backup', () => {
    expect(
      shouldSuggestBackup(progress, '2026-01-10', '2026-01-03', undefined),
    ).toBe(false);
  });

  it('does not ask again within two weeks', () => {
    const ask = (today: string) =>
      shouldSuggestBackup(progress, today, undefined, '2026-01-10');
    expect(ask('2026-01-23')).toBe(false);
    expect(ask('2026-01-24')).toBe(true);
  });
});
