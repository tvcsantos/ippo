// @vitest-environment node
import { expect, it } from 'vitest';
import { course } from '../../tests/support/learner.ts';
import { findProblems } from './validate.ts';

it('reports a lesson that comes before what it builds on', () => {
  const inOrder = findProblems(course).filter((p) => p.includes('before its'));
  expect(inOrder).toEqual([]);

  const units = course.units.map((unit) => ({
    ...unit,
    lessons: unit.lessons.toReversed(),
  }));
  expect(findProblems({ ...course, units: units.toReversed() })).toContainEqual(
    expect.stringMatching(/teaches ".+" before its prerequisite ".+"/),
  );
});
