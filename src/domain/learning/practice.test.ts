import { expect, it } from 'vitest';
import { course, Learner } from '../../../tests/support/learner.ts';
import { practiceExercises, type PracticeChoice } from './practice.ts';

const practise = (
  { progress, mode, date }: Learner,
  choice: PracticeChoice,
  random = () => 0.5,
) => practiceExercises(course, progress, mode, date, choice, random);

const learner = () =>
  new Learner()
    .lesson('one', [{ exercise: 'one/easy' }])
    .lesson('two', [{ exercise: 'two/easy', correct: false }]);

it('has nothing to offer a new learner', () => {
  const choices: PracticeChoice[] = [
    { kind: 'due' },
    { kind: 'mistakes' },
    { kind: 'weak' },
    { kind: 'topic', concept: 'a' },
    { kind: 'random' },
  ];
  for (const choice of choices) {
    expect(practise(new Learner(), choice)).toEqual([]);
  }
});

it('offers mistakes until they are put right', () => {
  expect(practise(learner(), { kind: 'mistakes' })).toEqual(['two/easy']);
  const fixed = learner().review([{ exercise: 'two/easy' }]);
  expect(practise(fixed, { kind: 'mistakes' })).toEqual([]);
});

it('starts with the weakest concept', () => {
  expect(practise(learner(), { kind: 'weak' })[0]).toMatch(/^two/);
});

it('keeps to the chosen topic', () => {
  const chosen = practise(learner(), { kind: 'topic', concept: 'a' });
  expect(chosen).toHaveLength(3);
  expect(chosen.every((ref) => ref.startsWith('one/'))).toBe(true);
});

it('mixes only exercises from content the learner has met', () => {
  let next = 0;
  const falling = () => 1 - next++ / 100;
  const chosen = practise(learner(), { kind: 'random' }, falling);
  expect(chosen).toHaveLength(6);
  expect(chosen[0]).toBe('two/hard');
  expect(chosen.some((ref) => ref.startsWith('three/'))).toBe(false);
});
