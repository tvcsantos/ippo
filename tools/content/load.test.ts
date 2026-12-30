// @vitest-environment node
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, expect, it } from 'vitest';
import type { Course } from '../../src/domain/content/schema.ts';
import { highlightCourse } from './highlight.ts';
import { loadCourse } from './load.ts';

let directory: string;

beforeEach(async () => {
  directory = await mkdtemp(join(tmpdir(), 'ippo-content-'));
  await cp('content/rust', directory, { recursive: true });
});
afterEach(() => rm(directory, { recursive: true, force: true }));

async function change(file: string, from: string, to: string) {
  const path = join(directory, file);
  const text = await readFile(path, 'utf8');
  expect(text).toContain(from);
  await writeFile(path, text.replace(from, to));
}

const lesson = 'units/ownership/moves.yaml';

it.each([
  [lesson, 'minutes: 6', 'minutes: 60', 'minutes'],
  [lesson, 'answer: city', 'answer: town', 'must be one of the options'],
  [lesson, '[[copy]]', 'title', 'exactly once'],
  [lesson, 'type: predict-output', 'type: guess', 'type'],
  [lesson, 'concepts: [moves]', 'concepts: [magic]', 'unknown concept'],
  [lesson, 'id: who-owns', 'id: one-owner', 'Duplicate step'],
  [lesson, 'explainedBy: one-owner', 'explainedBy: x', 'unknown explanation'],
  [lesson, 'id: moves', 'id: moving', 'Expected ID'],
  ['units/ownership/unit.yaml', '[moves]', '[moves, gone]', 'gone.yaml'],
])('rejects %s when "%s" becomes "%s"', async (file, from, to, message) => {
  await change(file, from, to);
  await expect(loadCourse(directory)).rejects.toThrow(message);
});

it('highlights all code without changing it', async () => {
  const { course } = await loadCourse(directory);
  const highlights = await highlightCourse(course);

  for (const code of codeIn(course)) {
    const lines = highlights.rust?.[code];
    const text = lines
      ?.map((line) =>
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

  expect(rust['let first = String::from("tea");']?.[0]?.[0]).toEqual({
    text: 'let',
    color: 'var(--code-token-keyword)',
  });
  expect(Object.keys(rust)).toEqual(
    expect.arrayContaining(['fn main() {', '}']),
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
