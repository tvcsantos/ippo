import { allLessons } from '../content/course.ts';
import type {
  Concept,
  Course,
  LearningMode,
  Lesson,
} from '../content/schema.ts';
import {
  latestLessonSession,
  sessionsOf,
  type Progress,
  type Session,
} from '../progress/derive.ts';
import { masteryKey, type ConceptMastery } from './mastery.ts';
import { dueConcepts, reviewDate } from './review.ts';
import { learningRules } from './rules.ts';
import { selectReviewExercises } from './selectReview.ts';

export type LessonStatus =
  | 'in-progress'
  | 'completed'
  /** Placement showed that the learner knows everything in it. */
  | 'known'
  | 'available'
  /** Can still be opened, after a notice. */
  | 'needs-prerequisites';

export interface LessonState {
  lesson: Lesson;
  status: LessonStatus;
  /** Completed at least once, even if a repeat is in progress. */
  completed: boolean;
  /** Prerequisites to learn or strengthen first. */
  missing: Concept[];
  /** A concept from this completed lesson is due for review. */
  reviewDue: boolean;
  /** The unfinished session to resume. */
  session?: Session | undefined;
}

/** The state of every lesson. It doesn't depend on the learning mode. */
export function lessonStates(
  course: Course,
  progress: Progress,
  today: string,
): LessonState[] {
  const lessons = allLessons(course);
  const due = new Set(
    dueConcepts(progress.mastery, course.id, today).map((m) => m.concept),
  );
  const masteryOf = (concept: string) =>
    progress.mastery.get(masteryKey(course.id, concept));
  const completed = new Set(
    sessionsOf(progress, course.id).flatMap(
      ({ completed: done, start: { content } }) =>
        done && content.kind === 'lesson' ? [content.lessonId] : [],
    ),
  );

  const isMet = (concept: string, earlier: Lesson[]) => {
    const mastery = masteryOf(concept);
    if (mastery) return mastery.level >= learningRules.prerequisiteLevel;
    // Some modes teach a concept without testing it.
    return earlier
      .filter((lesson) => lesson.concepts.includes(concept))
      .every((lesson) => completed.has(lesson.id));
  };

  return lessons.map((lesson, index) => {
    const earlier = lessons.slice(0, index);
    const latest = latestLessonSession(progress, course.id, lesson.id);
    const session = latest && !latest.completed ? latest : undefined;
    const missing = prerequisitesOf(course, lesson, earlier).filter(
      ({ id }) => !isMet(id, earlier),
    );
    const known = lesson.concepts.every(
      (id) =>
        (masteryOf(id)?.placedLevel ?? 0) >= learningRules.placement.knownLevel,
    );
    const isCompleted = completed.has(lesson.id);
    return {
      lesson,
      status: session
        ? 'in-progress'
        : isCompleted
          ? 'completed'
          : known
            ? 'known'
            : missing.length > 0
              ? 'needs-prerequisites'
              : 'available',
      completed: isCompleted,
      missing,
      reviewDue: isCompleted && lesson.concepts.some((id) => due.has(id)),
      session,
    };
  });
}

/**
 * Concepts a lesson builds on. A checkpoint also builds on the concepts that
 * it repeats from earlier lessons.
 */
function prerequisitesOf(
  course: Course,
  lesson: Lesson,
  earlier: Lesson[],
): Concept[] {
  const needed = new Set(
    course.concepts
      .filter(({ id }) => lesson.concepts.includes(id))
      .flatMap(({ prerequisites }) => prerequisites),
  );
  return course.concepts.filter(({ id }) =>
    lesson.concepts.includes(id)
      ? earlier.some(({ concepts }) => concepts.includes(id))
      : needed.has(id),
  );
}

/** What to do next. The kind and its details are the reason for it. */
export type NextStep =
  | { kind: 'resume'; lesson: Lesson; session: Session }
  | { kind: 'review'; concepts: ConceptMastery[]; exercises: string[] }
  | { kind: 'lesson'; lesson: Lesson; missing: Concept[] }
  | { kind: 'up-to-date'; nextReview?: string | undefined };

/** Recommends an unfinished lesson, then due reviews, then a new lesson. */
export function recommendNextStep(
  course: Course,
  progress: Progress,
  mode: LearningMode,
  today: string,
): NextStep {
  const states = lessonStates(course, progress, today);

  const [unfinished] = states
    .flatMap(({ lesson, session }) => (session ? [{ lesson, session }] : []))
    .sort((a, b) => b.session.start.at.localeCompare(a.session.start.at));
  if (unfinished) return { kind: 'resume', ...unfinished };

  const concepts = dueConcepts(progress.mastery, course.id, today);
  const exercises = selectReviewExercises(course, progress, concepts, mode);
  if (exercises.length > 0) return { kind: 'review', concepts, exercises };

  const next =
    states.find(({ status }) => status === 'available') ??
    states.find(({ status }) => status === 'needs-prerequisites');
  if (next) {
    return { kind: 'lesson', lesson: next.lesson, missing: next.missing };
  }

  const [nextReview] = [...progress.mastery.values()]
    .filter((m) => m.language === course.id)
    .map(reviewDate)
    .filter((date) => date > today)
    .sort();
  return { kind: 'up-to-date', nextReview };
}
