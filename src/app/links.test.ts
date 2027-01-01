import { readFile } from 'node:fs/promises';
import { expect, test } from 'vitest';
import { parse } from 'yaml';
import { reportProblemUrl } from './links.ts';

test('a problem report fills in the lesson form', async () => {
  const { searchParams } = new URL(
    reportProblemUrl('rust', 'moves/use-after-move'),
  );
  const form = parse(
    await readFile(
      `.github/ISSUE_TEMPLATE/${searchParams.get('template')}`,
      'utf8',
    ),
  ) as { body: { id?: string }[] };

  expect(form.body.map(({ id }) => id)).toContain('where');
  expect(searchParams.get('where')).toBe('rust, moves/use-after-move');
  expect(searchParams.get('title')).toBe('Lesson: moves/use-after-move');
});

test('a problem report names the translation', () => {
  const { searchParams } = new URL(reportProblemUrl('ai', 'a/b', 'pt-PT'));
  expect(searchParams.get('where')).toBe('ai, a/b (pt-PT)');
});
