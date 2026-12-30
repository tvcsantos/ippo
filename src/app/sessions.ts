import type { Course } from '../domain/content/schema.ts';
import { findLesson, isExercise } from '../domain/content/course.ts';
import {
  resolveForReview,
  resolveLesson,
  type LearnerContext,
  type ResolvedStep,
} from '../domain/learning/resolve.ts';
import type { Session } from '../domain/progress/derive.ts';
import type { EventOf } from '../domain/progress/events.ts';
import { createId, type ProgressStore } from '../storage/progressStore.ts';
import { openSession } from './useHashRoute.ts';

export type SessionContent = EventOf<'session-started'>['content'];

export function startSession(
  store: ProgressStore,
  language: string,
  { mode, familiarLanguage }: LearnerContext,
  content: SessionContent,
) {
  const sessionId = createId();
  void store.record({
    type: 'session-started',
    sessionId,
    language,
    mode,
    ...(familiarLanguage && { familiarLanguage }),
    content,
  });
  openSession(sessionId);
}

/** The steps of a session. Content removed since it started is left out. */
export function sessionSteps(course: Course, session: Session): ResolvedStep[] {
  const { content, ...context } = session.start;
  if (content.kind === 'lesson') {
    const lesson = findLesson(course, content.lessonId);
    return lesson ? resolveLesson(lesson, context) : [];
  }
  return content.exercises.flatMap((ref) => {
    const found = findExercise(course, ref);
    return found
      ? [resolveForReview(found.lesson, found.exercise, context)]
      : [];
  });
}

export function findExercise(course: Course, ref: string) {
  const [lessonId = '', stepId] = ref.split('/');
  const lesson = findLesson(course, lessonId);
  const exercise = lesson?.steps
    .filter(isExercise)
    .find((step) => step.id === stepId);
  return lesson && exercise ? { lesson, exercise } : undefined;
}
