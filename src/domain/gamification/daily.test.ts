import { describe, expect, it } from 'vitest';
import { Learner } from '../../../tests/support/learner.ts';
import type { Moment } from '../localDate.ts';
import { deriveProgress, type Progress } from '../progress/derive.ts';
import { dailyGoalOn, streaks } from './daily.ts';

const none = deriveProgress([]);
const hour = 60;

/** A moment from local time, such as "2026-01-01T23:30", and an offset. */
const local = (time: string, offset = 0): Moment => ({
  at: new Date(Date.parse(`${time}:00Z`) - offset * 60_000).toISOString(),
  date: time.slice(0, 10),
  offset,
});
const completed = (...completions: Moment[]): Progress => ({
  ...none,
  completions,
});
const current = (progress: Progress, now: Moment) =>
  streaks(progress, now).current;

describe('daily goal', () => {
  it('counts sessions on the local date', () => {
    const learner = new Learner()
      .record({ type: 'goal-changed', sessionsPerDay: 2 })
      .lesson('one')
      .lesson('two', [], false);
    const today = () => dailyGoalOn(learner.progress, learner.date);
    expect(today()).toEqual({ done: 1, goal: 2, reached: false });
    learner.review([]);
    expect(today().reached).toBe(true);
    learner.wait(1);
    expect(today()).toMatchObject({ done: 0, reached: false });
  });
});

describe('streaks', () => {
  it('starts at zero', () => {
    expect(streaks(none, local('2026-01-01T12:00'))).toEqual({
      current: 0,
      longest: 0,
    });
  });

  it('counts days, not sessions', () => {
    const progress = completed(
      local('2026-01-01T09:00'),
      local('2026-01-01T18:00'),
      local('2026-01-02T09:00'),
    );
    expect(current(progress, local('2026-01-02T20:00'))).toBe(2);
  });

  it('stays open all of the next day, then ends', () => {
    const progress = completed(
      local('2026-01-01T09:00'),
      local('2026-01-02T09:00'),
    );
    expect(current(progress, local('2026-01-03T23:59'))).toBe(2);
    expect(streaks(progress, local('2026-01-04T00:00'))).toEqual({
      current: 0,
      longest: 2,
    });
  });

  it('changes day at local midnight', () => {
    const progress = completed(
      local('2026-01-01T23:59', -5 * hour),
      local('2026-01-02T00:01', -5 * hour),
    );
    expect(current(progress, local('2026-01-02T00:02', -5 * hour))).toBe(2);
  });

  it('starts again after a missed day', () => {
    const progress = completed(
      local('2026-01-01T09:00'),
      local('2026-01-02T09:00'),
      local('2026-01-04T00:30'),
    );
    expect(streaks(progress, local('2026-01-04T12:00'))).toEqual({
      current: 1,
      longest: 2,
    });
  });

  it('survives flying east over a skipped date', () => {
    const losAngeles = local('2026-01-01T20:00', -8 * hour);
    const tokyo = local('2026-01-03T10:00', 9 * hour);
    expect(current(completed(losAngeles), tokyo)).toBe(1);
    expect(current(completed(losAngeles, tokyo), tokyo)).toBe(2);
  });

  it('survives flying west to an earlier date', () => {
    const progress = completed(
      local('2026-01-01T20:00', 9 * hour),
      local('2026-01-02T08:00', 9 * hour),
      local('2026-01-01T18:00', -8 * hour),
    );
    expect(current(progress, local('2026-01-01T19:00', -8 * hour))).toBe(2);
    expect(current(progress, local('2026-01-03T12:00', -8 * hour))).toBe(2);
  });

  it('survives clock changes', () => {
    const spring = completed(
      local('2026-03-28T23:30', 1 * hour),
      local('2026-03-29T23:30', 2 * hour),
      local('2026-03-30T00:10', 2 * hour),
    );
    expect(current(spring, local('2026-03-30T12:00', 2 * hour))).toBe(3);
    const autumn = completed(
      local('2026-10-24T12:00', 2 * hour),
      local('2026-10-25T02:30', 1 * hour),
    );
    expect(current(autumn, local('2026-10-25T12:00', 1 * hour))).toBe(2);
  });

  it('ignores a session recorded while the clock was wrong', () => {
    const progress = completed(
      local('2026-01-01T09:00'),
      local('2030-01-01T09:00'),
    );
    expect(current(progress, local('2026-01-01T12:00'))).toBe(1);
  });
});
