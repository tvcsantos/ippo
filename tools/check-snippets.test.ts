// @vitest-environment node
import { expect, it } from 'vitest';
import { collectChecks } from './check-snippets.ts';
import { loadCourse } from './content/load.ts';

it('checks that unlisted orders of blocks do not work', async () => {
  const { course } = await loadCourse('tests/samples');
  const checks = collectChecks(course).filter(({ where }) =>
    where.startsWith('exercise-types/clone-then-move'),
  );

  expect(checks).toHaveLength(24);
  expect(checks.filter(({ mustFail }) => !mustFail)).toHaveLength(1);
});

it('checks every accepted answer for a blank', async () => {
  const { course } = await loadCourse('tests/first-lesson');
  const checks = collectChecks(course).filter(({ where }) =>
    where.startsWith('moves/keep-both'),
  );

  expect(checks.length).toBeGreaterThan(1);
  expect(checks.every(({ code }) => !code.includes('[['))).toBe(true);
});
