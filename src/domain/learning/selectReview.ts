import { allLessons, isExercise, stepRef } from '../content/course.ts';
import type { Course, LearningMode } from '../content/schema.ts';
import { sessionsOf, type Progress } from '../progress/derive.ts';
import { masteryKey, type ConceptMastery } from './mastery.ts';
import { learningRules } from './rules.ts';

/**
 * Chooses exercises for the given concepts, most urgent concept first.
 *
 * Each concept gets the exercises closest to the learner's level, and among
 * those the ones they have not seen for longest.
 */
export function selectReviewExercises(
  course: Course,
  progress: Progress,
  concepts: ConceptMastery[],
  mode: LearningMode,
): string[] {
  const sessions = sessionsOf(progress, course.id);
  const completedLessons = new Set(
    sessions.flatMap(({ completed, start: { content } }) =>
      completed && content.kind === 'lesson' ? [content.lessonId] : [],
    ),
  );
  const lastAnswered = new Map<string, string>();
  for (const answer of sessions.flatMap((session) => session.answers)) {
    const previous = lastAnswered.get(answer.exercise) ?? '';
    if (answer.at > previous) lastAnswered.set(answer.exercise, answer.at);
  }

  // Only content the learner has met, or already knew at placement.
  const candidates = allLessons(course).flatMap((lesson) =>
    lesson.steps.filter(isExercise).flatMap((exercise) =>
      completedLessons.has(lesson.id) ||
      exercise.concepts.every((id) =>
        progress.mastery.has(masteryKey(course.id, id)),
      )
        ? [
            {
              ref: stepRef(lesson.id, exercise.id),
              exercise,
              suitsMode: !exercise.modes || exercise.modes.includes(mode),
            },
          ]
        : [],
    ),
  );

  const queues = concepts.map(({ concept, level }) => {
    const all = candidates.filter((c) => c.exercise.concepts.includes(concept));
    const suitable = all.filter((c) => c.suitsMode);
    const target = learningRules.difficultyByLevel[level] ?? 1;
    // A concept met in another mode can still be reviewed.
    return (suitable.length > 0 ? suitable : all)
      .toSorted(
        (a, b) =>
          Math.abs(a.exercise.difficulty - target) -
            Math.abs(b.exercise.difficulty - target) ||
          (lastAnswered.get(a.ref) ?? '').localeCompare(
            lastAnswered.get(b.ref) ?? '',
          ),
      )
      .map((c) => c.ref);
  });

  // Take turns, so that every concept appears before any gets a second one.
  const chosen = new Set<string>();
  for (let i = 0; i < learningRules.reviewExercisesPerConcept; i++) {
    for (const queue of queues) {
      if (chosen.size === learningRules.reviewLength) return [...chosen];
      const next = queue.find((ref) => !chosen.has(ref));
      if (next) chosen.add(next);
    }
  }
  return [...chosen];
}
