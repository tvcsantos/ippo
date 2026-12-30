import { describe, expect, it } from 'vitest';
import { course, Learner } from '../../../tests/support/learner.ts';
import { learningModes } from '../content/schema.ts';
import { lessonStates, recommendNextStep } from './path.ts';

const statuses = ({ progress, date }: Learner) =>
  lessonStates(course, progress, date).map((state) => state.status);
const next = ({ progress, date, mode }: Learner) =>
  recommendNextStep(course, progress, mode, date);

const easy = (lesson: string) => ({ exercise: `${lesson}/easy` });

describe('lesson states', () => {
  it('starts with only the first lesson available', () => {
    const learner = new Learner();
    expect(statuses(learner)).toEqual([
      'available',
      'needs-prerequisites',
      'needs-prerequisites',
    ]);
    const [, second] = lessonStates(course, learner.progress, learner.date);
    expect(second?.missing.map(({ id }) => id)).toEqual(['a']);
  });

  it('opens the next lesson once its prerequisite is shown', () => {
    expect(statuses(new Learner().lesson('one', [easy('one')]))).toEqual([
      'completed',
      'available',
      'needs-prerequisites',
    ]);
  });

  it('keeps the next lesson back after an unresolved mistake', () => {
    const wrong = [{ ...easy('one'), correct: false }];
    expect(statuses(new Learner().lesson('one', wrong))[1]).toBe(
      'needs-prerequisites',
    );
  });

  it('accepts a completed lesson that did not test the concept', () => {
    expect(statuses(new Learner().lesson('one'))[1]).toBe('available');
  });

  it('keeps a checkpoint back until its unit is learned', () => {
    const [unit] = course.units;
    const [one] = unit?.lessons ?? [];
    if (!unit || !one) throw new Error('Missing lessons');
    const checkpoint = { ...one, id: 'check', concepts: ['a', 'b', 'c'] };
    const longer = {
      ...course,
      units: [{ ...unit, lessons: [...unit.lessons, checkpoint] }],
    };
    const last = ({ progress, date }: Learner) =>
      lessonStates(longer, progress, date).at(-1)?.status;

    const learner = new Learner();
    expect(last(learner)).toBe('needs-prerequisites');
    learner.lesson('one', [easy('one')]).lesson('two', [easy('two')]);
    expect(last(learner)).toBe('needs-prerequisites');
    learner.lesson('three', [easy('three')]);
    expect(last(learner)).toBe('available');
  });

  it('remembers completion while a repeat is in progress', () => {
    const learner = new Learner().lesson('one').lesson('one', [], false);
    const [first] = lessonStates(course, learner.progress, learner.date);
    expect(first).toMatchObject({ status: 'in-progress', completed: true });
  });

  it('marks a completed lesson when its concept is due', () => {
    const learner = new Learner().lesson('one', [easy('one')]);
    const isDue = () =>
      lessonStates(course, learner.progress, learner.date)[0]?.reviewDue;
    expect(isDue()).toBe(false);
    learner.wait(1);
    expect(isDue()).toBe(true);
  });
});

describe('next step', () => {
  it('resumes an unfinished lesson first', () => {
    const learner = new Learner()
      .lesson('one', [{ ...easy('one'), correct: false }])
      .lesson('two', [], false);
    expect(next(learner)).toMatchObject({
      kind: 'resume',
      lesson: { id: 'two' },
    });
  });

  it('offers due reviews before a new lesson', () => {
    const learner = new Learner().lesson('one', [easy('one')]);
    expect(next(learner)).toMatchObject({
      kind: 'lesson',
      lesson: { id: 'two' },
      missing: [],
    });
    learner.wait(1);
    expect(next(learner)).toMatchObject({
      kind: 'review',
      concepts: [{ concept: 'a' }],
    });
  });

  it('moves on the same day once a mistake is put right', () => {
    const learner = new Learner().lesson('one', [
      easy('one'),
      { exercise: 'one/medium', correct: false },
    ]);
    expect(next(learner).kind).toBe('review');
    learner.review([{ exercise: 'one/medium' }]);
    expect(next(learner)).toMatchObject({
      kind: 'lesson',
      lesson: { id: 'two' },
    });
  });

  it('says when the next review is, once everything is done', () => {
    const learner = new Learner()
      .lesson('one', [easy('one')])
      .lesson('two', [easy('two')])
      .lesson('three', [easy('three')]);
    expect(next(learner)).toEqual({
      kind: 'up-to-date',
      nextReview: '2026-01-02',
    });
  });
});

it('keeps mastery and progress whatever the learning mode', () => {
  const learner = new Learner()
    .lesson('one', [easy('one')])
    .lesson('two', [{ ...easy('two'), correct: false }], false);
  const before = learner.progress;
  const expected = statuses(learner);

  for (const mode of learningModes) {
    learner.mode = mode;
    expect(statuses(learner)).toEqual(expected);
    // The unfinished lesson can still be resumed.
    expect(next(learner)).toMatchObject({
      kind: 'resume',
      session: { start: { mode: 'scratch' } },
    });
  }

  // Learning on in another mode builds on the same mastery.
  learner.mode = 'refresher';
  learner.wait(1).review([easy('one')]);
  expect(learner.level('a')).toBe(2);
  expect(learner.progress.mistakes).toEqual(before.mistakes);
  expect(learner.progress.xp.total).toBeGreaterThan(before.xp.total);
});
