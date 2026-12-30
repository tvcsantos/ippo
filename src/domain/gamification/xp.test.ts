import { describe, expect, it } from 'vitest';
import { Learner } from '../../../tests/support/learner.ts';
import { levelFor } from './xp.ts';

const total = (learner: Learner) => learner.progress.xp.total;
const easy = { exercise: 'one/easy' };

describe('XP', () => {
  it('rewards answers and finishing the lesson', () => {
    expect(total(new Learner().lesson('one', [easy]))).toBe(10 + 20);
  });

  it('gives less for a retry or an answer with help', () => {
    const retry = [
      { ...easy, correct: false },
      { ...easy, attempt: 2 },
    ];
    expect(total(new Learner().lesson('one', retry))).toBe(5 + 20);
    const helped = [{ ...easy, assisted: true }];
    expect(total(new Learner().lesson('one', helped))).toBe(5 + 20);
  });

  it('gives nothing for repeating a completed lesson the same day', () => {
    const learner = new Learner().lesson('one', [easy]);
    const before = total(learner);
    // Even an exercise that was not in the first run.
    learner.lesson('one', [easy, { exercise: 'one/hard' }]);
    expect(total(learner)).toBe(before);
    learner.wait(1).lesson('one', [easy]);
    expect(total(learner)).toBe(before * 2);
  });

  it('counts an exercise once a day when a lesson is restarted', () => {
    const learner = new Learner()
      .lesson('one', [easy], false)
      .lesson('one', [easy]);
    expect(total(learner)).toBe(10 + 20);
  });

  it('rewards a review only when it adds something', () => {
    const learner = new Learner().lesson('one', [easy]).wait(1);
    const before = total(learner);
    learner.review([easy]);
    expect(total(learner)).toBe(before + 30);
    learner.review([easy]);
    expect(total(learner)).toBe(before + 30);
  });

  it('rewards putting a mistake right on the same day', () => {
    const learner = new Learner().lesson('one', [
      { ...easy, correct: false },
      { ...easy, attempt: 2 },
    ]);
    const before = total(learner);
    learner.review([easy]);
    expect(total(learner)).toBe(before + 5 + 20);
  });

  it('is known for each session', () => {
    const { xp } = new Learner().lesson('one', [easy]).progress;
    expect(xp.bySession.get('session-1')).toBe(30);
  });
});

it.each([
  [0, 1, 0, 100],
  [99, 1, 99, 100],
  [100, 2, 0, 200],
  [299, 2, 199, 200],
  [300, 3, 0, 300],
])('%i XP is level %i', (xp, level, earned, needed) => {
  expect(levelFor(xp)).toEqual({ level, earned, needed });
});
