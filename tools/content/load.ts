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
import { wordsIn, type Images } from '../../src/domain/content/images.ts';
import { allLessons } from '../../src/domain/content/course.ts';
import { findImageProblem } from './images.ts';
import {
  loadTranslations,
  type LoadedTranslations,
} from './loadTranslations.ts';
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
  images: Images;
  translations: LoadedTranslations['translations'];
  files: string[];
}

/** Reads and validates one course folder, with its translations. */
export async function loadCourse(directory: string): Promise<LoadedCourse> {
  const english = await loadEnglishCourse(directory);
  const { translations, files, problems } = await loadTranslations(
    directory,
    english.course,
  );
  if (problems.length > 0) throw new ContentError(problems);
  return { ...english, translations, files: [...english.files, ...files] };
}

/** Reads a course without its translations, which may need work. */
export async function loadEnglishCourse(
  directory: string,
): Promise<Omit<LoadedCourse, 'translations'>> {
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
  const {
    images,
    paths,
    problems: imageProblems,
  } = await loadImages(directory, course);
  const found = [...findProblems(course), ...imageProblems];
  if (found.length > 0) throw new ContentError(found);
  addLabels(course, images);
  return { course, images, files: [...files, ...paths] };
}

/** Every drawing in a lesson, with the ID of its step. */
function imagesOf(lesson: Lesson) {
  return lesson.steps.flatMap((step) => {
    const variants =
      step.type === 'explanation' ? Object.values(step.variants ?? {}) : [];
    return [step, ...variants].flatMap(({ image }) =>
      image ? [{ id: step.id, image }] : [],
    );
  });
}

/** Puts the words of each drawing next to its caption, for translators. */
function addLabels(course: Course, images: Images) {
  for (const { image } of allLessons(course).flatMap(imagesOf)) {
    const labels = wordsIn(images[image.file] ?? '');
    if (Object.keys(labels).length > 0) image.labels = labels;
  }
}

/** Reads the drawings that a course uses, and reports any it doesn't. */
async function loadImages(directory: string, course: Course) {
  const folder = join(directory, 'images');
  const images: Images = {};
  const problems: string[] = [];
  const used = new Map<string, string>();
  for (const lesson of allLessons(course)) {
    for (const { id, image } of imagesOf(lesson)) {
      used.set(image.file, `${lesson.id}/${id}`);
    }
  }
  const present = await readdir(folder).catch((error: unknown): string[] => {
    // A course without drawings has no folder for them.
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw error;
  });
  for (const [file, step] of used) {
    if (!present.includes(file)) {
      problems.push(`step "${step}": images/${file} not found`);
      continue;
    }
    const svg = await readFile(join(folder, file), 'utf8');
    const problem = findImageProblem(svg);
    if (problem) problems.push(`images/${file}: ${problem}`);
    images[file] = svg.trim();
  }
  for (const file of present) {
    if (file.startsWith('.') || used.has(file)) continue;
    problems.push(`images/${file}: no step uses it`);
  }
  const paths = [...used.keys()].map((file) => join(folder, file));
  return { images, paths, problems };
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
