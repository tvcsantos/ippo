import { addDays, daysBetween, localDate, type Moment } from '../localDate.ts';
import type { Progress } from '../progress/derive.ts';

export interface DailyGoal {
  done: number;
  goal: number;
  reached: boolean;
}

export function dailyGoalOn(progress: Progress, date: string): DailyGoal {
  const done = progress.completions.filter((c) => c.date === date).length;
  const goal = progress.dailyGoal;
  return { done, goal, reached: done >= goal };
}

export interface Streaks {
  current: number;
  longest: number;
}

/** Days in a row with a completed session. Today may still be open. */
export function streaks(progress: Progress, now: Moment): Streaks {
  // Skips dates that a wrong clock put in the future. Travelling west can
  // make a real session look one day ahead.
  const latest = addDays(now.date, 1);
  let previous: Moment | undefined;
  let run = 0;
  let longest = 0;

  for (const completion of progress.completions) {
    if (completion.date > latest) continue;
    if (previous && completion.date <= previous.date) continue;
    run = previous && isNextDay(previous, completion) ? run + 1 : 1;
    longest = Math.max(longest, run);
    previous = completion;
  }

  const active =
    previous && (now.date <= previous.date || isNextDay(previous, now));
  return { current: active ? run : 0, longest };
}

function isNextDay(previous: Moment, next: Moment): boolean {
  if (daysBetween(previous.date, next.date) <= 1) return true;
  // Travelling east can skip a date that the learner never had a chance to
  // use, so also compare using the time zone they came from.
  return (
    previous.offset !== undefined &&
    next.offset !== undefined &&
    next.offset > previous.offset &&
    daysBetween(previous.date, localDate(next.at, previous.offset)) <= 1
  );
}
