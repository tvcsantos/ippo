import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { parse } from 'yaml';
import { z } from 'zod';
import {
  conceptSchema,
  courseSchema,
  lessonSchema,
  unitSchema,
  type Course,
  type Lesson,
  type Unit,
} from '../../src/domain/content/schema.ts';
import { findProblems } from './validate.ts';

/** Lists everything wrong with a course, so it can be fixed in one go. */
export class ContentError extends Error {
  readonly problems: string[];

  constructor(problems: string[]) {
    super(problems.join('\n'));
    this.problems = problems;
  }
}

export interface LoadedCourse {
  course: Course;
  files: string[];
}

/** Reads and validates one course folder. */
export async function loadCourse(directory: string): Promise<LoadedCourse> {
  const files: string[] = [];
  const problems: string[] = [];

  /** Returns undefined, after noting why, when the file can't be used. */
  async function read<T>(
    path: string[],
    schema: z.ZodType<T>,
  ): Promise<T | undefined> {
    const file = join(directory, ...path);
    files.push(file);
    const name = relative(process.cwd(), file);
    let source: unknown;
    try {
      source = parse(await readFile(file, 'utf8'));
    } catch (error) {
      const missing = (error as NodeJS.ErrnoException).code === 'ENOENT';
      problems.push(
        `${name}: ${missing ? 'file not found' : (error as Error).message}`,
      );
      return undefined;
    }
    const result = schema.safeParse(source);
    if (result.success) return result.data;
    for (const issue of result.error.issues) {
      problems.push(`${name}: ${describe(issue, source)}`);
    }
    return undefined;
  }

  const details = await read(['course.yaml'], courseSchema);
  const concepts = await read(['concepts.yaml'], z.array(conceptSchema));
  const units: Unit[] = [];

  for (const unitId of details?.units ?? []) {
    const unit = await read(['units', unitId, 'unit.yaml'], unitSchema);
    if (!unit) continue;
    checkId(`units/${unitId}/unit.yaml`, unitId, unit.id);
    const lessons: Lesson[] = [];
    for (const lessonId of unit.lessons) {
      const file = `${lessonId}.yaml`;
      const lesson = await read(['units', unitId, file], lessonSchema);
      if (!lesson) continue;
      checkId(`units/${unitId}/${file}`, lessonId, lesson.id);
      lessons.push(lesson);
    }
    units.push({ ...unit, lessons });

    const listed = new Set([
      'unit.yaml',
      ...unit.lessons.map((l) => `${l}.yaml`),
    ]);
    for (const file of await readdir(join(directory, 'units', unitId))) {
      if (!file.endsWith('.yaml') || listed.has(file)) continue;
      problems.push(`units/${unitId}/${file}: not listed in unit.yaml`);
    }
  }

  function checkId(file: string, expected: string, actual: string) {
    if (expected === actual) return;
    problems.push(
      `${file}: the ID "${actual}" must match the name "${expected}"`,
    );
  }

  // References can only be checked once every file could be read.
  if (problems.length > 0 || !details || !concepts) {
    throw new ContentError(problems);
  }
  const { id, name, summary, codeLanguage, placement } = details;
  const course = {
    id,
    name,
    summary,
    codeLanguage,
    concepts,
    units,
    placement,
  };
  const found = findProblems(course);
  if (found.length > 0) throw new ContentError(found);
  return { course, files };
}

/** Describes an issue, naming list items by their ID where they have one. */
function describe(issue: z.core.$ZodIssue, source: unknown): string {
  let current: unknown = source;
  const path = issue.path.map((key) => {
    current = (current as Record<PropertyKey, unknown> | undefined)?.[key];
    const id = (current as { id?: unknown } | null | undefined)?.id;
    return typeof key === 'number' && typeof id === 'string'
      ? `"${id}"`
      : String(key);
  });
  const message =
    issue.code === 'invalid_union' && issue.path.at(-1) === 'type'
      ? `unsupported type ${JSON.stringify(current)}`
      : issue.message;
  return path.length > 0 ? `${path.join(' > ')}: ${message}` : message;
}
