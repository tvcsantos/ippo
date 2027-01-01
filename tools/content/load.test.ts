// @vitest-environment node
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  highlightKey,
  unpackLines,
} from '../../src/domain/content/highlight.ts';
import type { Course } from '../../src/domain/content/schema.ts';
import { highlightCourse } from './highlight.ts';
import { ContentError, loadCourse } from './load.ts';

let directory: string;

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), 'ippo-content-'));
  await cp('tests/first-lesson', directory, { recursive: true });
});
afterEach(() => rm(directory, { recursive: true, force: true }));

async function change(file: string, from: string, to: string) {
  const path = join(directory, file);
  const text = await readFile(path, 'utf8');
  expect(text).toContain(from);
  await writeFile(path, text.replace(from, to));
}

const lesson = 'units/ownership/moves.yaml';
const unit = 'units/ownership/unit.yaml';

it.each([
  ['a wrong value', lesson, 'minutes: 6', 'minutes: 60', 'minutes: Too big'],
  ['a missing field', lesson, 'title: Moves', '', 'title: '],
  ['an unknown field', lesson, 'minutes: 6', 'minutes: 6\nhours: 1', '"hours"'],
  [
    'an answer that is not an option',
    lesson,
    'answer: city',
    'answer: town',
    'steps > "who-owns" > answer: The answer must be one of the options',
  ],
  ['a missing blank', lesson, '[[copy]]', 'title', 'exactly once'],
  [
    'an unsupported exercise type',
    lesson,
    'type: predict-output',
    'type: guess',
    'steps > "follow-the-move" > type: unsupported type "guess"',
  ],
  [
    'an unknown concept',
    lesson,
    'concepts: [moves]',
    'concepts: [magic]',
    'step "moves/follow-the-move": unknown concept "magic"',
  ],
  [
    'a concept the lesson does not list',
    lesson,
    'concepts: [ownership, moves, copy-and-clone]',
    'concepts: [ownership, moves]',
    'add concept "copy-and-clone" to the lesson',
  ],
  [
    'a duplicate step',
    lesson,
    'id: who-owns',
    'id: one-owner',
    'duplicate step in lesson "moves": "one-owner"',
  ],
  [
    'a duplicate option',
    lesson,
    'id: days',
    'id: main',
    'duplicate option in step "moves/who-owns": "main"',
  ],
  [
    'an unknown explanation',
    lesson,
    'explainedBy: one-owner',
    'explainedBy: gone',
    'unknown explanation "gone"',
  ],
  [
    'an unknown comparison language',
    lesson,
    'kotlin:',
    'klingon:',
    'unknown comparison language "klingon"',
  ],
  ['an ID that changed', lesson, 'id: moves', 'id: moving', 'must match'],
  ['a missing file', unit, '[moves]', '[moves, gone]', 'gone.yaml: file not'],
  ['a file that is not listed', unit, '[moves]', '[other]', 'not listed'],
  [
    'an unknown prerequisite',
    'concepts.yaml',
    '[ownership]',
    '[magic]',
    'concept "moves": unknown concept "magic"',
  ],
  [
    'a duplicate concept',
    'concepts.yaml',
    'id: copy-and-clone',
    'id: moves',
    'duplicate concept: "moves"',
  ],
  [
    'circular prerequisites',
    'concepts.yaml',
    'prerequisites: [ownership]',
    'prerequisites: [copy-and-clone]',
    'circular prerequisites: moves → copy-and-clone → moves',
  ],
  [
    'an unknown placement exercise',
    'course.yaml',
    'moves/second-call',
    'moves/gone',
    'placement quiz: unknown exercise "moves/gone"',
  ],
  [
    'a text quoted twice',
    lesson,
    "text: '`days`'",
    `text: "'\`days\`'"`,
    'lesson "moves": steps > who-owns > options > days > text: remove the quote',
  ],
  [
    'a name quoted twice',
    'concepts.yaml',
    'name: Moves',
    `name: '"Moves"'`,
    'concepts > moves > name: remove the quote marks',
  ],
  ['broken YAML', 'concepts.yaml', '- id: moves', '- id: [', 'concepts.yaml'],
])('rejects %s', async (_, file, from, to, message) => {
  await change(file, from, to);
  await expect(loadCourse(directory)).rejects.toThrow(message);
});

it('accepts quotes that belong to the text', async () => {
  await change(lesson, 'title: Moves', `title: '"Mine" or "yours"'`);
  // A typed answer can be a character, such as 'C'.
  await change(lesson, 'accept:', `accept:\n          - "'C'"`);
  await expect(loadCourse(directory)).resolves.toBeDefined();
});

it('rejects a lesson without exercises for one of the modes', async () => {
  const path = join(directory, lesson);
  const text = await readFile(path, 'utf8');
  // Limits every step that has no modes yet.
  await writeFile(
    path,
    text
      .replaceAll(/^ {4}modes: .*\n/gm, '')
      .replaceAll(/^ {4}type: .*$/gm, '$&\n    modes: [scratch]'),
  );
  await expect(loadCourse(directory)).rejects.toThrow(
    'no exercise for the "refresher" mode',
  );
});

it('reports every problem at once', async () => {
  await change(lesson, 'minutes: 6', 'minutes: 60');
  await change('concepts.yaml', 'name: Moves', 'title: Moves');
  const error: unknown = await loadCourse(directory).catch((e: unknown) => e);
  expect(error).toBeInstanceOf(ContentError);
  expect((error as ContentError).problems.join('\n')).toMatch(
    /concepts\.yaml[^]*moves\.yaml/,
  );
});

describe('drawings', () => {
  const svg = '<svg viewBox="0 0 1 1"><path d="M0 0H1" /></svg>\n';
  const image = '    image: { file: tea.svg, alt: A cup of tea. }\n';
  const add = (step: string) =>
    change(lesson, `- id: ${step}\n`, `- id: ${step}\n${image}`);
  const save = async (text: string) => {
    await mkdir(join(directory, 'images'));
    await writeFile(join(directory, 'images', 'tea.svg'), text);
  };

  it('come with the course', async () => {
    await add('one-owner');
    await save(svg);
    const { images, files } = await loadCourse(directory);
    expect(images).toEqual({ 'tea.svg': svg.trim() });
    expect(files).toContain(join(directory, 'images', 'tea.svg'));
  });

  it('must exist', async () => {
    await add('who-owns');
    await expect(loadCourse(directory)).rejects.toThrow(
      'step "moves/who-owns": images/tea.svg not found',
    );
  });

  it('must be used', async () => {
    await save(svg);
    await expect(loadCourse(directory)).rejects.toThrow(
      'images/tea.svg: no step uses it',
    );
  });

  it('must be safe', async () => {
    await add('one-owner');
    await save('<svg viewBox="0 0 1 1"><script /></svg>');
    await expect(loadCourse(directory)).rejects.toThrow(
      "images/tea.svg: <script> isn't allowed",
    );
  });

  it('must be described', async () => {
    await add('one-owner');
    await change(lesson, ', alt: A cup of tea.', '');
    await expect(loadCourse(directory)).rejects.toThrow('image > alt');
  });
});

it('accepts a course that is not about programming', async () => {
  const { course } = await loadCourse('tests/general');
  expect(course.codeLanguage).toBeUndefined();
  expect(await highlightCourse(course)).toEqual({});
});

it('rejects code in a course without a code language', async () => {
  await change('course.yaml', 'codeLanguage: rust\n', '');
  await expect(loadCourse(directory)).rejects.toThrow(
    'step "moves/follow-the-move": code and comparisons need a "codeLanguage"',
  );
});

it('highlights all code without changing it', async () => {
  const { course } = await loadCourse(directory);
  const highlights = await highlightCourse(course);

  for (const code of codeIn(course)) {
    const packed = highlights.rust?.[highlightKey(code)];
    expect(packed).toBeDefined();
    const text = unpackLines(code, packed)
      .map((line) =>
        line
          .map((token) =>
            'blank' in token ? `[[${token.blank}]]` : token.text,
          )
          .join(''),
      )
      .join('\n');
    expect(text).toBe(code);
  }
  expect(Object.keys(highlights.kotlin ?? {})).toHaveLength(2);
});

it('highlights blocks as they appear in the program', async () => {
  const { course } = await loadCourse('tests/samples');
  const { rust = {} } = await highlightCourse(course);

  const code = 'let first = String::from("tea");';
  expect(unpackLines(code, rust[highlightKey(code)])[0]?.[0]).toEqual({
    text: 'let',
    color: 'token-keyword',
  });
  expect(Object.keys(rust)).toEqual(
    expect.arrayContaining(['fn main() {', '}'].map(highlightKey)),
  );
});

function codeIn(course: Course): string[] {
  return course.units
    .flatMap((unit) => unit.lessons)
    .flatMap((l) => l.steps)
    .flatMap((step) =>
      'snippet' in step && step.snippet ? [step.snippet.code] : [],
    );
}
