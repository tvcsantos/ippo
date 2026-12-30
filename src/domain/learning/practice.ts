import { findExercise } from '../content/course.ts';
import type { Course, LearningMode } from '../content/schema.ts';
import type { Progress } from '../progress/derive.ts';
import { masteryKey } from './mastery.ts';
import { dueConcepts } from './review.ts';
import { learningRules } from './rules.ts';
import { selectReviewExercises, unlockedExercises } from './selectReview.ts';

export type PracticeChoice =
  | { kind: 'due' }
  | { kind: 'mistakes' }
  | { kind: 'weak' }
  | { kind: 'topic'; concept: string }
  | { kind: 'random' };

/** Exercises for a practice session. Empty when there is nothing to do. */
export function practiceExercises(
  course: Course,
  progress: Progress,
  mode: LearningMode,
  today: string,
  choice: PracticeChoice,
  random: () => number,
): string[] {
  const { mastery } = progress;
  const select = (concepts: Parameters<typeof selectReviewExercises>[2]) =>
    selectReviewExercises(course, progress, concepts, mode);

  switch (choice.kind) {
    case 'due':
      return select(dueConcepts(mastery, course.id, today));
    case 'mistakes':
      return progress.mistakes
        .filter(
          ({ language, exercise }) =>
            language === course.id && findExercise(course, exercise),
        )
        .map(({ exercise }) => exercise)
        .slice(0, learningRules.reviewLength);
    case 'weak':
      return select(
        [...mastery.values()]
          .filter(
            ({ language, level }) =>
              language === course.id && level <= learningRules.weakLevel,
          )
          .sort((a, b) => a.level - b.level),
      );
    case 'topic': {
      const known = mastery.get(masteryKey(course.id, choice.concept));
      return known ? select([known]) : [];
    }
    case 'random':
      return unlockedExercises(course, progress, mode)
        .filter(({ suitsMode }) => suitsMode)
        .map(({ ref }) => ({ ref, order: random() }))
        .sort((a, b) => a.order - b.order)
        .map(({ ref }) => ref)
        .slice(0, learningRules.reviewLength);
  }
}
