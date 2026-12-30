import {
  emptyXp,
  rewardAnswer,
  rewardCompletion,
  type Xp,
} from '../gamification/xp.ts';
import {
  applyAnswer,
  applyPlacement,
  type MasteryByConcept,
} from '../learning/mastery.ts';
import type { Moment } from '../localDate.ts';
import type { EventOf, ProgressEvent } from './events.ts';

export interface Session {
  id: string;
  language: string;
  start: EventOf<'session-started'>;
  answers: EventOf<'exercise-answered'>[];
  /** Steps finished, or exercises answered correctly. */
  doneSteps: Set<string>;
  completed: boolean;
}

export interface Mistake {
  language: string;
  exercise: string;
}

export interface Progress {
  dailyGoal: number;
  /** Sessions in the order they started. */
  sessions: Map<string, Session>;
  /** When each lesson or review was completed, in order. */
  completions: Moment[];
  /** Oldest first. */
  mistakes: Mistake[];
  mastery: MasteryByConcept;
  xp: Xp;
}

/** Calculates the learner's current state from their full history. */
export function deriveProgress(events: readonly ProgressEvent[]): Progress {
  const sessions = new Map<string, Session>();
  const completions: Moment[] = [];
  const mistakes = new Map<string, Mistake>();
  const mastery: MasteryByConcept = new Map();
  const xp = emptyXp();
  let dailyGoal = 1;

  for (const event of [...events].sort(byTime)) {
    switch (event.type) {
      case 'goal-changed':
        dailyGoal = event.sessionsPerDay;
        break;
      case 'session-started':
        sessions.set(event.sessionId, {
          id: event.sessionId,
          language: event.language,
          start: event,
          answers: [],
          doneSteps: new Set(),
          completed: false,
        });
        break;
      case 'exercise-answered': {
        const session = sessions.get(event.sessionId);
        session?.answers.push(event);
        if (session?.start.content.kind === 'placement') {
          session.doneSteps.add(event.exercise);
          break;
        }
        applyAnswer(mastery, event);
        if (session) rewardAnswer(xp, session, event);
        const key = `${event.language}:${event.exercise}`;
        if (event.correct) {
          session?.doneSteps.add(event.exercise);
          // A retry or a hint does not show that the mistake is resolved.
          if (event.attempt === 1 && !event.assisted) mistakes.delete(key);
        } else if (!mistakes.has(key)) {
          mistakes.set(key, {
            language: event.language,
            exercise: event.exercise,
          });
        }
        break;
      }
      case 'levels-placed':
        applyPlacement(mastery, event);
        break;
      case 'step-completed':
        sessions.get(event.sessionId)?.doneSteps.add(event.step);
        break;
      case 'session-completed': {
        const session = sessions.get(event.sessionId);
        if (!session || session.completed) break;
        session.completed = true;
        rewardCompletion(xp, session, event.date);
        if (session.start.content.kind !== 'placement') {
          const { at, date, offset } = event;
          completions.push({ at, date, offset });
        }
      }
    }
  }

  return {
    dailyGoal,
    sessions,
    completions,
    mistakes: [...mistakes.values()],
    mastery,
    xp,
  };
}

function byTime(a: ProgressEvent, b: ProgressEvent): number {
  return (
    compare(Date.parse(a.at), Date.parse(b.at)) ||
    compare(a.seq, b.seq) ||
    compare(a.id, b.id)
  );
}

function compare<T extends string | number>(a: T, b: T): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Sessions for one language, in the order they started. */
export function sessionsOf(progress: Progress, language: string): Session[] {
  return [...progress.sessions.values()].filter(
    (session) => session.language === language,
  );
}

/** The most recent session for a lesson. */
export function latestLessonSession(
  progress: Progress,
  language: string,
  lessonId: string,
): Session | undefined {
  return sessionsOf(progress, language).findLast(
    ({ start: { content } }) =>
      content.kind === 'lesson' && content.lessonId === lessonId,
  );
}

export interface SessionSummary {
  exercises: number;
  correctFirstTime: number;
  concepts: string[];
  mistakes: string[];
}

export function summariseSession(session: Session): SessionSummary {
  const { answers } = session;
  const exercises = new Set(answers.map((answer) => answer.exercise));
  const mistakes = new Set(
    answers.filter((a) => !a.correct).map((a) => a.exercise),
  );
  return {
    exercises: exercises.size,
    correctFirstTime: exercises.size - mistakes.size,
    concepts: [...new Set(answers.flatMap((answer) => answer.concepts))],
    mistakes: [...mistakes],
  };
}
