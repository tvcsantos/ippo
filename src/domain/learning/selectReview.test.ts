import { expect, it } from 'vitest';
import { course, Learner } from '../../../tests/support/learner.ts';
import type { Course } from '../content/schema.ts';
import type { ConceptMastery } from './mastery.ts';
import { selectReviewExercises } from './selectReview.ts';

const concept = (name: string, level = 1): ConceptMastery => ({
  language: 'rust',
  concept: name,
  level,
  levelBefore: level,
  assessedOn: '2026-01-01',
});
const select = (learner: Learner, ...concepts: ConceptMastery[]) =>
  selectReviewExercises(course, learner.progress, concepts, learner.mode);

it.each([
  [0, 'one/easy'],
  [2, 'one/medium'],
  [5, 'one/hard'],
])('starts with the difficulty that suits level %i', (level, expected) => {
  expect(select(new Learner().lesson('one'), concept('a', level))[0]).toBe(
    expected,
  );
});

it('prefers the exercise seen longest ago', () => {
  const learner = new Learner()
    .lesson('one', [{ exercise: 'one/hard' }])
    .wait(1)
    .review([{ exercise: 'one/easy' }]);
  // Both are equally far from the target difficulty.
  expect(select(learner, concept('a', 2))).toEqual([
    'one/medium',
    'one/hard',
    'one/easy',
  ]);
});

it('takes turns between concepts', () => {
  const learner = new Learner().lesson('one').lesson('two');
  expect(select(learner, concept('b'), concept('a')).slice(0, 2)).toEqual([
    'two/easy',
    'one/easy',
  ]);
});

it('leaves out content the learner has not met', () => {
  expect(select(new Learner(), concept('a'))).toEqual([]);
});

it('uses exercises from another mode when there is nothing else', () => {
  const scratchOnly: Course = {
    ...course,
    units: course.units.map((unit) => ({
      ...unit,
      lessons: unit.lessons.map((lesson) => ({
        ...lesson,
        steps: lesson.steps.map((step) => ({ ...step, modes: ['scratch'] })),
      })),
    })),
  };
  const { progress } = new Learner().lesson('one');
  expect(
    selectReviewExercises(scratchOnly, progress, [concept('a')], 'refresher'),
  ).toHaveLength(3);
});
