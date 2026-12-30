import { expect, it } from 'vitest';
import {
  deriveProgress,
  latestLessonSession,
  summariseSession,
} from './derive.ts';
import type { NewEvent, ProgressEvent } from './events.ts';

function history(...events: NewEvent[]): ProgressEvent[] {
  return events.map(
    (event, seq) =>
      ({
        ...event,
        id: `event-${seq}`,
        at: '2026-01-01T10:00:00.000Z',
        date: '2026-01-01',
        seq,
      }) as ProgressEvent,
  );
}

const start = (sessionId: string): NewEvent => ({
  type: 'session-started',
  sessionId,
  language: 'rust',
  mode: 'scratch',
  content: { kind: 'lesson', lessonId: 'moves' },
});
const answer = (
  sessionId: string,
  correct: boolean,
  { attempt = 1, assisted = false } = {},
): NewEvent => ({
  type: 'exercise-answered',
  sessionId,
  language: 'rust',
  exercise: 'moves/a',
  concepts: ['moves'],
  correct,
  attempt,
  assisted,
});
const complete = (sessionId: string): NewEvent => ({
  type: 'session-completed',
  sessionId,
});

const mistakes = (...events: NewEvent[]) =>
  deriveProgress(history(...events)).mistakes.map((m) => m.exercise);

it('keeps a mistake after a correct retry', () => {
  expect(
    mistakes(start('1'), answer('1', false), answer('1', true, { attempt: 2 })),
  ).toEqual(['moves/a']);
});

it('clears a mistake only after an unaided first attempt', () => {
  const wrong = [start('1'), answer('1', false), start('2')];
  expect(mistakes(...wrong, answer('2', true, { assisted: true }))).toEqual([
    'moves/a',
  ]);
  expect(mistakes(...wrong, answer('2', true))).toEqual([]);
});

it('keeps mastery when the learning mode changes', () => {
  const inMode = (sessionId: string, mode: 'scratch' | 'refresher') =>
    ({ ...start(sessionId), mode }) as NewEvent;
  const { mastery } = deriveProgress(
    history(
      inMode('1', 'scratch'),
      answer('1', true),
      inMode('2', 'refresher'),
      answer('2', true),
    ),
  );
  expect([...mastery.values()]).toMatchObject([{ concept: 'moves', level: 1 }]);
});

it('counts each completed session once', () => {
  const progress = deriveProgress(
    history(start('1'), complete('1'), complete('1')),
  );
  expect(progress.completedSessionsByDate.get('2026-01-01')).toBe(1);
});

it('gives the same result whatever order events are loaded in', () => {
  const events = history(start('1'), answer('1', false), complete('1'));
  expect(deriveProgress([...events].reverse())).toEqual(deriveProgress(events));
});

it('finds the latest session of a lesson', () => {
  const progress = deriveProgress(
    history(start('1'), complete('1'), start('2')),
  );
  expect(latestLessonSession(progress, 'rust', 'moves')?.id).toBe('2');
  expect(latestLessonSession(progress, 'go', 'moves')).toBeUndefined();
});

it('measures accuracy by first attempts', () => {
  const session = deriveProgress(
    history(start('1'), answer('1', false), answer('1', true, { attempt: 2 })),
  ).sessions.get('1');
  expect(session && summariseSession(session)).toEqual({
    exercises: 1,
    correctFirstTime: 0,
    concepts: ['moves'],
    mistakes: ['moves/a'],
  });
});
