import { expect, test } from 'vitest';
import type { Locale } from '../domain/content/locales.ts';
import type { CourseSummary } from '../domain/content/schema.ts';
import { loadMessages } from '../messages/index.ts';
import { untranslatedNote } from './untranslated.ts';

const messages = await loadMessages('pt-PT');

const note = (untranslatedCount: number, locale?: Locale) =>
  untranslatedNote(
    { locale, lessonCount: 3, untranslatedCount } as CourseSummary,
    'pt-PT',
    messages,
  );

test('a course without a translation is marked as English', () => {
  expect(note(0)).toBe('Por agora, as lições estão em inglês.');
  expect(note(3, 'pt-PT')).toBe('Por agora, as lições estão em inglês.');
});

test('a partly translated course says how many lessons are in English', () => {
  expect(note(1, 'pt-PT')).toBe('Por agora, 1 lição está em inglês.');
});

test('a translated course has no note', () => {
  expect(note(0, 'pt-PT')).toBeUndefined();
});
