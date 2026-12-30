import type { Course, Exercise, Lesson, Step } from './schema.ts';

/** Identifies a step within a language, such as "moves/keep-both". */
export function stepRef(lessonId: string, stepId: string): string {
  return `${lessonId}/${stepId}`;
}

export function isExercise(step: Step): step is Exercise {
  return step.type !== 'explanation';
}

export function allLessons(course: Course): Lesson[] {
  return course.units.flatMap((unit) => unit.lessons);
}

export function findLesson(course: Course, id: string): Lesson | undefined {
  return allLessons(course).find((lesson) => lesson.id === id);
}

/** Finds an exercise by a reference such as "moves/keep-both". */
export function findExercise(course: Course, ref: string) {
  const [lessonId = '', stepId] = ref.split('/');
  const lesson = findLesson(course, lessonId);
  const exercise = lesson?.steps
    .filter(isExercise)
    .find((step) => step.id === stepId);
  return lesson && exercise ? { lesson, exercise } : undefined;
}

/** Languages with at least one comparison in the course. */
export function comparisonLanguages(course: Course): string[] {
  const steps = allLessons(course).flatMap((lesson) => lesson.steps);
  return [
    ...new Set(steps.flatMap((step) => Object.keys(step.comparisons ?? {}))),
  ];
}
