// @vitest-environment node
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { stringify } from 'yaml';
import { allLessons, lessonLocale } from '../../src/domain/content/course.ts';
import { loadCourse, loadEnglishCourse } from './load.ts';
import { translationFile } from './loadTranslations.ts';
import {
  courseSource,
  fingerprint,
  lessonSource,
  textOf,
  type TextTree,
} from './translation.ts';

const lesson = 'units/basics/tea-types.yaml';
const translatedCourse = 'translations/pt-PT/course.yaml';
const translatedLesson = `translations/pt-PT/${lesson}`;

let directory: string;

/** Marks every text, so that it's easy to see where it comes from. */
const mark = (text: TextTree): TextTree =>
  Object.fromEntries(
    Object.entries(text).map(([key, words]) => [
      key,
      typeof words === 'string'
        ? `PT ${words}`
        : Array.isArray(words)
          ? words.map((word) => `PT ${word}`)
          : mark(words),
    ]),
  );

async function save(file: string, content: object) {
  const path = join(directory, file);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, stringify(content));
}

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), 'ippo-translation-'));
  await cp('tests/general', directory, { recursive: true });
  const { course } = await loadEnglishCourse(directory);
  const names = courseSource(course);
  await save(join(...translationFile(course, 'pt-PT')), {
    source: fingerprint(names),
    ...mark(textOf(names)),
  });
  for (const english of allLessons(course)) {
    const source = lessonSource(english);
    await save(join(...translationFile(course, 'pt-PT', english.id)), {
      source: fingerprint(source),
      review: 'reviewed',
      ...mark(textOf(source)),
    });
  }
});
afterEach(() => rm(directory, { recursive: true, force: true }));

async function change(file: string, from: string, to: string) {
  const path = join(directory, file);
  const text = await readFile(path, 'utf8');
  expect(text).toContain(from);
  await writeFile(path, text.replace(from, to));
}

async function translation() {
  const { translations } = await loadCourse(directory);
  const result = translations['pt-PT'];
  if (!result) throw new Error('There is no translation');
  return result;
}

it('replaces the words and nothing else', async () => {
  const { course: english } = await loadCourse(directory);
  const { course, warnings } = await translation();
  expect(warnings).toEqual([]);
  expect(course).toMatchObject({
    id: 'tea',
    name: 'PT Tea',
    locale: 'pt-PT',
    untranslated: [],
  });
  expect(course.concepts[0]?.name).toBe('PT Types of tea');
  expect(course.units[0]?.title).toMatch(/^PT /);

  const [before] = allLessons(english);
  const [after] = allLessons(course);
  expect(after?.title).toBe('PT Types of tea');
  expect(after?.steps[0]).toMatchObject({
    id: 'one-plant',
    variants: {
      experienced: { body: expect.stringMatching(/^PT /) as string },
    },
  });
  const structure = (value: unknown) =>
    JSON.stringify(value).replaceAll('"PT ', '"');
  expect(structure(after?.steps)).toBe(structure(before?.steps));
});

it('translates the words in drawings', async () => {
  await mkdir(join(directory, 'images'));
  await writeFile(
    join(directory, 'images/cup.svg'),
    '<svg viewBox="0 0 9 9"><text>Hot tea</text><text>20 °C</text></svg>',
  );
  await change(
    lesson,
    '    title: One plant, many teas\n',
    '    title: One plant, many teas\n    image: { file: cup.svg, alt: A cup }\n',
  );
  const { course } = await loadEnglishCourse(directory);
  const [english] = allLessons(course);
  if (!english) throw new Error('There is no lesson');
  const source = lessonSource(english);
  const save = async (words: TextTree) => {
    await writeFile(
      join(directory, translatedLesson),
      stringify({
        source: fingerprint(source),
        review: 'unreviewed',
        ...words,
      }),
    );
  };

  await save(mark(textOf(source)));
  const [translated] = allLessons((await translation()).course);
  expect(translated?.steps[0]?.image).toEqual({
    file: 'cup.svg',
    alt: 'PT A cup',
    labels: { 'Hot tea': 'PT Hot tea', '20 °C': 'PT 20 °C' },
  });

  await change(translatedLesson, 'Hot tea:', 'Warm tea:');
  await expect(loadCourse(directory)).rejects.toThrow(
    'image > labels > Hot tea: not translated',
  );
});

it('needs a review of both the lesson and its translation', async () => {
  const review = async () =>
    allLessons((await translation()).course)[0]?.review;
  expect(await review()).toBe('unreviewed');
  await change(lesson, 'review: unreviewed', 'review: reviewed');
  expect(await review()).toBe('reviewed');
  await change(translatedLesson, 'review: reviewed', 'review: unreviewed');
  expect(await review()).toBe('unreviewed');
});

it('shows a lesson in English until it is translated', async () => {
  await rm(join(directory, translatedLesson));
  const { course, warnings } = await translation();
  expect(warnings).toEqual([]);
  expect(course.untranslated).toEqual(['tea-types']);
  expect(allLessons(course)[0]?.title).toBe('Types of tea');
  expect(lessonLocale(course, 'tea-types')).toBe('en');
});

it('keeps a translation when only the English words change', async () => {
  await change(lesson, 'title: Types of tea', 'title: Kinds of tea');
  const { course, warnings } = await translation();
  expect(warnings).toEqual([
    expect.stringContaining('the English text has changed'),
  ]);
  expect(allLessons(course)[0]?.title).toBe('PT Types of tea');
});

it.each([
  ['an answer', 'answer: false', 'answer: true'],
  ['an ID', 'id: same-plant', 'id: one-origin'],
])('goes back to English when %s changes', async (_, from, to) => {
  await change(lesson, from, to);
  const { course, warnings } = await translation();
  expect(warnings).toEqual([expect.stringContaining('works differently')]);
  expect(course.untranslated).toEqual(['tea-types']);
  expect(allLessons(course)[0]?.title).toBe('Types of tea');
});

it('shows a new concept in English', async () => {
  await change('concepts.yaml', 'id: tea-types', 'id: kinds');
  await change(lesson, 'concepts: [tea-types]', 'concepts: [kinds]');
  const path = join(directory, lesson);
  const text = await readFile(path, 'utf8');
  await writeFile(path, text.replaceAll('[tea-types]', '[kinds]'));
  const { course, warnings } = await translation();
  expect(course.name).toBe('PT Tea');
  expect(course.concepts[0]?.name).toBe('Types of tea');
  expect(warnings.join('\n')).toContain('concepts > kinds: not translated');
});

it.each([
  [
    'a text quoted twice',
    translatedLesson,
    'title: PT Types of tea',
    `title: "'PT Types of tea'"`,
    'title: remove the quote marks',
  ],
  [
    'a missing text',
    translatedLesson,
    'title: PT Types',
    'x: PT Types',
    'title: not translated',
  ],
  [
    'an unknown text',
    translatedLesson,
    'title: PT Types',
    'extra: a\ntitle: PT Types',
    'extra: has no place',
  ],
  ['a missing version', translatedLesson, 'source: ', 'from: ', 'source: '],
  [
    'a wrong version',
    translatedCourse,
    'source: ',
    'source: new',
    'npm run translation',
  ],
  [
    'a missing name',
    translatedCourse,
    'name: PT Tea',
    '',
    'name: not translated',
  ],
])('rejects %s', async (_, file, from, to, message) => {
  await change(file, from, to);
  await expect(loadCourse(directory)).rejects.toThrow(message);
});

it('rejects a file for a lesson that does not exist', async () => {
  await save('translations/pt-PT/units/basics/gone.yaml', {});
  await expect(loadCourse(directory)).rejects.toThrow('no lesson has this');
});

it('rejects a language that the app does not have', async () => {
  await save('translations/xx/course.yaml', {});
  await expect(loadCourse(directory)).rejects.toThrow('locales.ts first');
});

it('translates answers in words, but not numbers or code', () => {
  const blanks = {
    kind: { label: 'Kind', accept: ['direct'] },
    volts: { label: 'Volts', accept: ['1.5'] },
  };
  expect(textOf({ type: 'fill-text', blanks })).toEqual({
    blanks: {
      kind: { label: 'Kind', accept: ['direct'] },
      volts: { label: 'Volts' },
    },
  });
  expect(
    textOf({
      type: 'fill-code',
      prompt: 'Prompt',
      snippet: { code: 'code', expect: { output: 'text' } },
      blanks: { call: { label: 'Call', accept: ['run()'] } },
    }),
  ).toEqual({ prompt: 'Prompt', blanks: { call: { label: 'Call' } } });
});
