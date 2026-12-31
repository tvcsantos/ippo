import { isExercise, stepRef } from '../content/course.ts';
import type {
  Comparison,
  Exercise,
  Explanation,
  LearningMode,
  Lesson,
  Step,
} from '../content/schema.ts';

export interface LearnerContext {
  mode: LearningMode;
  familiarLanguage?: string | undefined;
}

export interface ResolvedExplanation {
  ref: string;
  step: Explanation;
  comparison?: Comparison | undefined;
}

export interface ResolvedExercise {
  ref: string;
  step: Exercise;
  comparison?: Comparison | undefined;
  /** The related explanation, when the learner has not just read it. */
  reminder?: ResolvedExplanation | undefined;
}

export type ResolvedStep = ResolvedExplanation | ResolvedExercise;

/** Selects and adapts the steps of a lesson for one learner. */
export function resolveLesson(
  lesson: Lesson,
  context: LearnerContext,
): ResolvedStep[] {
  const steps = lesson.steps.filter(
    (step) => !step.modes || step.modes.includes(context.mode),
  );
  if (context.mode === 'refresher') {
    return steps
      .filter(isExercise)
      .map((exercise) => resolveForReview(lesson, exercise, context));
  }
  return steps.map((step) =>
    isExercise(step)
      ? {
          ref: stepRef(lesson.id, step.id),
          step,
          comparison: comparisonFor(step, context),
        }
      : resolveExplanation(lesson, step, context),
  );
}

/** Prepares an exercise for use without the explanation before it. */
export function resolveForReview(
  lesson: Lesson,
  exercise: Exercise,
  context: LearnerContext,
): ResolvedExercise {
  const explanation = lesson.steps.find(
    (step): step is Explanation =>
      step.type === 'explanation' && step.id === exercise.explainedBy,
  );
  return {
    ref: stepRef(lesson.id, exercise.id),
    step: exercise,
    comparison: comparisonFor(exercise, context),
    reminder: explanation && resolveExplanation(lesson, explanation, context),
  };
}

function resolveExplanation(
  lesson: Lesson,
  step: Explanation,
  context: LearnerContext,
): ResolvedExplanation {
  // Everyone but beginners falls back to the concise wording.
  const variant =
    step.variants?.[context.mode] ??
    (context.mode === 'scratch' ? undefined : step.variants?.experienced);
  return {
    ref: stepRef(lesson.id, step.id),
    step: {
      ...step,
      title: variant?.title ?? step.title,
      body: variant?.body ?? step.body,
      image: variant?.image ?? step.image,
      snippet: variant?.snippet ?? step.snippet,
    },
    comparison: comparisonFor(step, context),
  };
}

function comparisonFor(
  step: Step,
  { mode, familiarLanguage }: LearnerContext,
): Comparison | undefined {
  return mode === 'transition' && familiarLanguage
    ? step.comparisons?.[familiarLanguage]
    : undefined;
}
