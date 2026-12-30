import { readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { parse } from 'yaml';
import { z } from 'zod';
import {
  conceptSchema,
  languageSchema,
  lessonSchema,
  unitSchema,
  type Course,
  type Lesson,
  type Unit,
} from '../../src/domain/content/schema.ts';

export class ContentError extends Error {}

export interface LoadedCourse {
  course: Course;
  files: string[];
}

/** Reads and validates one language folder. */
export async function loadCourse(directory: string): Promise<LoadedCourse> {
  const files: string[] = [];

  async function read<T>(path: string[], schema: z.ZodType<T>): Promise<T> {
    const file = join(directory, ...path);
    files.push(file);
    const name = relative(process.cwd(), file);
    let source: unknown;
    try {
      source = parse(await readFile(file, 'utf8'));
    } catch (error) {
      throw new ContentError(`${name}: ${(error as Error).message}`);
    }
    const result = schema.safeParse(source);
    if (!result.success) {
      throw new ContentError(`${name}:\n${z.prettifyError(result.error)}`);
    }
    return result.data;
  }

  const language = await read(['language.yaml'], languageSchema);
  const concepts = await read(['concepts.yaml'], z.array(conceptSchema));
  const units: Unit[] = [];
  for (const unitId of language.units) {
    const unit = await read(['units', unitId, 'unit.yaml'], unitSchema);
    const lessons: Lesson[] = [];
    for (const lessonId of unit.lessons) {
      const path = ['units', unitId, `${lessonId}.yaml`];
      lessons.push(await read(path, lessonSchema));
    }
    checkIds([unitId, ...unit.lessons], [unit.id, ...lessons.map((l) => l.id)]);
    units.push({ ...unit, lessons });
  }

  const { id, name, summary } = language;
  const course = { id, name, summary, concepts, units };
  checkReferences(course);
  return { course, files };
}

function checkIds(expected: string[], actual: string[]) {
  expected.forEach((id, index) => {
    if (id !== actual[index]) {
      throw new ContentError(`Expected ID "${id}", found "${actual[index]}"`);
    }
  });
}

function checkReferences(course: Course) {
  const conceptIds = unique('concept', course.concepts);
  for (const { id, prerequisites } of course.concepts) {
    checkConcepts(`concept "${id}"`, prerequisites);
  }
  const lessons = course.units.flatMap((unit) => unit.lessons);
  unique('unit', course.units);
  unique('lesson', lessons);
  for (const lesson of lessons) {
    checkConcepts(`lesson "${lesson.id}"`, lesson.concepts);
    unique(`step in lesson "${lesson.id}"`, lesson.steps);
    const explanations = lesson.steps
      .filter((step) => step.type === 'explanation')
      .map((step) => step.id);
    for (const step of lesson.steps) {
      if (step.type === 'explanation') continue;
      const where = `step "${lesson.id}/${step.id}"`;
      checkConcepts(where, step.concepts);
      if (step.explainedBy && !explanations.includes(step.explainedBy)) {
        throw new ContentError(
          `${where}: unknown explanation "${step.explainedBy}"`,
        );
      }
    }
  }

  function checkConcepts(where: string, ids: string[]) {
    const missing = ids.find((id) => !conceptIds.has(id));
    if (missing) {
      throw new ContentError(`${where}: unknown concept "${missing}"`);
    }
  }
}

function unique(kind: string, items: { id: string }[]): Set<string> {
  const ids = new Set<string>();
  for (const { id } of items) {
    if (ids.has(id)) throw new ContentError(`Duplicate ${kind} "${id}"`);
    ids.add(id);
  }
  return ids;
}
