import {
  findExercise,
  isExercise,
  modesFor,
} from '../../src/domain/content/course.ts';
import { familiarLanguages } from '../../src/domain/content/languages.ts';
import type {
  Concept,
  Course,
  LearningMode,
  Lesson,
  Step,
} from '../../src/domain/content/schema.ts';
import { courseSource, findStrayQuotes, textOf } from './translation.ts';

/** Finds problems that the schema can't, mostly between parts of a course. */
export function findProblems(course: Course): string[] {
  const lessons = course.units.flatMap((unit) => unit.lessons);
  const concepts = new Set(course.concepts.map(({ id }) => id));
  const taught = new Set(lessons.flatMap((lesson) => lesson.concepts));

  return [
    ...findStrayQuotes(textOf(courseSource(course))),
    ...duplicates('concept', course.concepts),
    ...duplicates('unit', course.units),
    ...duplicates('lesson', lessons),
    ...course.concepts.flatMap((concept) => [
      ...unknown(`concept "${concept.id}"`, concept.prerequisites, concepts),
      ...(taught.has(concept.id)
        ? []
        : [`concept "${concept.id}": no lesson teaches it`]),
    ]),
    ...cycles(course.concepts),
    ...orderProblems(course.concepts, lessons),
    ...lessons.flatMap((lesson) =>
      lessonProblems(lesson, concepts, modesFor(course)),
    ),
    ...(course.codeLanguage === undefined ? codeProblems(lessons) : []),
    ...course.placement
      .filter((ref) => !findExercise(course, ref))
      .map((ref) => `placement quiz: unknown exercise "${ref}"`),
    ...duplicates(
      'exercise in the placement quiz',
      course.placement.map((id) => ({ id })),
    ),
  ];
}

/** Code needs a language, and comparisons need a language to compare with. */
function codeProblems(lessons: Lesson[]): string[] {
  return lessons.flatMap((lesson) =>
    lesson.steps
      .filter((step) => hasCode(step) || step.comparisons)
      .map(
        (step) =>
          `step "${lesson.id}/${step.id}": code and comparisons need a "codeLanguage" in course.yaml`,
      ),
  );
}

function hasCode(step: Step): boolean {
  if ('snippet' in step && step.snippet) return true;
  return (
    step.type === 'explanation' &&
    Object.values(step.variants ?? {}).some((variant) => variant?.snippet)
  );
}

function lessonProblems(
  lesson: Lesson,
  concepts: Set<string>,
  modes: LearningMode[],
): string[] {
  const where = `lesson "${lesson.id}"`;
  const exercises = lesson.steps.filter(isExercise);
  const explanations = new Set(
    lesson.steps.filter((step) => !isExercise(step)).map((step) => step.id),
  );

  return [
    ...findStrayQuotes(textOf(lesson)).map((problem) => `${where}: ${problem}`),
    ...duplicates(`step in ${where}`, lesson.steps),
    ...unknown(where, lesson.concepts, concepts),
    ...modes
      .filter(
        (mode) => !exercises.some((e) => !e.modes || e.modes.includes(mode)),
      )
      .map((mode) => `${where}: no exercise for the "${mode}" mode`),
    ...lesson.steps.flatMap((step) =>
      Object.keys(step.comparisons ?? {})
        .filter((language) => !(language in familiarLanguages))
        .map(
          (language) =>
            `step "${lesson.id}/${step.id}": unknown comparison language "${language}"`,
        ),
    ),
    ...exercises.flatMap((exercise) => {
      const step = `step "${lesson.id}/${exercise.id}"`;
      const { explainedBy } = exercise;
      return [
        ...unknown(step, exercise.concepts, concepts),
        ...exercise.concepts
          .filter((id) => concepts.has(id) && !lesson.concepts.includes(id))
          .map((id) => `${step}: add concept "${id}" to the lesson too`),
        ...(explainedBy && !explanations.has(explainedBy)
          ? [`${step}: unknown explanation "${explainedBy}"`]
          : []),
        ...('options' in exercise
          ? duplicates(`option in ${step}`, exercise.options)
          : []),
      ];
    }),
  ];
}

/** Finds lessons that come before something they build on. */
function orderProblems(concepts: Concept[], lessons: Lesson[]): string[] {
  const firstLesson = (id: string) =>
    lessons.findIndex((lesson) => lesson.concepts.includes(id));
  return concepts.flatMap(({ id, prerequisites }) => {
    const lesson = lessons[firstLesson(id)];
    if (!lesson) return [];
    return prerequisites
      .filter((other) => firstLesson(other) > firstLesson(id))
      .map(
        (other) =>
          `lesson "${lesson.id}": teaches "${id}" before its prerequisite "${other}"`,
      );
  });
}

function duplicates(kind: string, items: { id: string }[]): string[] {
  const ids = items.map(({ id }) => id);
  return [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))].map(
    (id) => `duplicate ${kind}: "${id}"`,
  );
}

function unknown(where: string, ids: string[], known: Set<string>): string[] {
  return ids
    .filter((id) => !known.has(id))
    .map((id) => `${where}: unknown concept "${id}"`);
}

/** Reports each circular chain of prerequisites once. */
function cycles(concepts: Concept[]): string[] {
  const byId = new Map(concepts.map((concept) => [concept.id, concept]));
  const finished = new Set<string>();
  const problems: string[] = [];

  function visit(id: string, trail: string[]) {
    if (trail.includes(id)) {
      const loop = [...trail.slice(trail.indexOf(id)), id];
      problems.push(`circular prerequisites: ${loop.join(' → ')}`);
      return;
    }
    if (finished.has(id)) return;
    for (const next of byId.get(id)?.prerequisites ?? []) {
      visit(next, [...trail, id]);
    }
    finished.add(id);
  }

  for (const { id } of concepts) visit(id, []);
  return problems;
}
