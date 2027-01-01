import { expect, it } from 'vitest';
import { course, Learner } from '../../../tests/support/learner.ts';
import { lessonStates, recommendNextStep } from './path.ts';
import { isOutOfReach, scorePlacement } from './placement.ts';

const answer = (concept: string, correct = true, extra = {}) => ({
  concepts: [concept],
  correct,
  attempt: 1,
  assisted: false,
  ...extra,
});
const score = (...answers: ReturnType<typeof answer>[]) =>
  Object.fromEntries(
    scorePlacement(course, answers).map((p) => [p.concept, p.level]),
  );

it('suggests a level from the share of right answers', () => {
  expect(score(answer('a'), answer('a'))).toEqual({ a: 3 });
  expect(score(answer('a'), answer('a', false))).toEqual({ a: 1 });
  expect(score(answer('a', false))).toEqual({ a: 0 });
});

it('ignores retries and does not count help as knowledge', () => {
  expect(score(answer('a', false), answer('a', true, { attempt: 2 }))).toEqual({
    a: 0,
  });
  expect(score(answer('a', true, { assisted: true }))).toEqual({ a: 0 });
});

it('credits untested prerequisites of a known concept', () => {
  expect(score(answer('c'))).toEqual({ a: 3, b: 3, c: 3 });
  expect(score(answer('b'), answer('a', false))).toEqual({ a: 0, b: 3 });
});

it('leaves out questions that build on three wrong answers in a row', () => {
  const wrong = [answer('a', false), answer('b', false), answer('a', false)];
  expect(isOutOfReach(course, ['c'], wrong.slice(1))).toBe(false);
  expect(isOutOfReach(course, ['c'], wrong)).toBe(true);
  expect(isOutOfReach(course, ['c'], [answer('a'), ...wrong])).toBe(true);
  expect(isOutOfReach(course, ['c'], [...wrong, answer('b')])).toBe(false);
});

it('still asks questions that do not build on the wrong answers', () => {
  const wrong = [answer('b', false), answer('c', false), answer('c', false)];
  expect(isOutOfReach(course, ['a'], wrong)).toBe(false);
});

it('changes nothing until the learner accepts the result', () => {
  const learner = new Learner().placement([
    { exercise: 'one/easy', correct: false },
    { exercise: 'two/easy' },
  ]);
  const { progress } = learner;
  expect(progress.mastery.size).toBe(0);
  expect(progress.mistakes).toEqual([]);
  expect(progress.xp.total).toBe(0);
  expect(progress.completions).toEqual([]);
});

it('skips lessons the learner already knows, and reviews them later', () => {
  const learner = new Learner().record({
    type: 'levels-placed',
    language: 'rust',
    levels: [
      { concept: 'a', level: 3 },
      { concept: 'b', level: 1 },
    ],
  });
  const states = lessonStates(course, learner.progress, learner.date);
  expect(states.map(({ status }) => status)).toEqual([
    'known',
    'available',
    'available',
  ]);
  const next = () =>
    recommendNextStep(course, learner.progress, learner.mode, learner.date);
  expect(next()).toMatchObject({ kind: 'lesson', lesson: { id: 'two' } });
  learner.wait(7);
  expect(next().kind).toBe('review');
});

it('never lowers a level that was already earned', () => {
  const learner = new Learner()
    .lesson('one', [{ exercise: 'one/easy' }])
    .wait(1)
    .review([{ exercise: 'one/easy' }])
    .record({
      type: 'levels-placed',
      language: 'rust',
      levels: [{ concept: 'a', level: 0 }],
    });
  expect(learner.level('a')).toBe(2);
});
