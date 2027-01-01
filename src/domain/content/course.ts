import { baseLocale, type Locale } from './locales.ts';
import {
  learningModes,
  type Course,
  type CourseSummary,
  type Exercise,
  type LearningMode,
  type Lesson,
  type Step,
} from './schema.ts';

/** Identifies a step within a course, such as "moves/keep-both". */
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

/** Comparisons are between programming languages, so other courses skip them. */
export function modesFor(course: Pick<Course, 'codeLanguage'>): LearningMode[] {
  return learningModes.filter(
    (mode) => mode !== 'transition' || course.codeLanguage !== undefined,
  );
}

function comparisonLanguages(course: Course): string[] {
  const steps = allLessons(course).flatMap((lesson) => lesson.steps);
  return [
    ...new Set(steps.flatMap((step) => Object.keys(step.comparisons ?? {}))),
  ];
}

/** The language of a course's own texts, such as its name and concepts. */
export function courseLocale(course: Pick<Course, 'locale'>): Locale {
  return course.locale ?? baseLocale;
}

/** The language that a lesson is written in. */
export function lessonLocale(course: Course, lessonId: string): Locale {
  return course.untranslated?.includes(lessonId)
    ? baseLocale
    : courseLocale(course);
}

/** Everything that learners can see before they start a course. */
export function summariseCourse(course: Course): CourseSummary {
  const { id, name, summary, codeLanguage, placement, locale } = course;
  return {
    id,
    name,
    summary,
    codeLanguage,
    placement,
    locale,
    lessonCount: allLessons(course).length,
    untranslatedCount: course.untranslated?.length ?? 0,
    comparisonLanguages: comparisonLanguages(course),
  };
}
