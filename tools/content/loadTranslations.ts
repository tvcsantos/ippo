import { readdir, readFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { parse } from 'yaml';
import { z } from 'zod';
import {
  isTranslatedLocale,
  type TranslatedLocale,
} from '../../src/domain/content/locales.ts';
import {
  lessonSchema,
  type Course,
  type Lesson,
} from '../../src/domain/content/schema.ts';
import {
  courseSource,
  fingerprint,
  fitText,
  lessonSource,
  textOf,
  withText,
} from './translation.ts';

const sourceSchema = z
  .string()
  .regex(/^[0-9a-f]{8}-[0-9a-f]{8}$/, 'Run npm run translation to set it');
// What the words belong to is checked against the English text.
const courseFileSchema = z.looseObject({ source: sourceSchema });
const lessonFileSchema = z.looseObject({
  source: sourceSchema,
  review: lessonSchema.shape.review,
});

export interface Translation {
  course: Course;
  /** Work for a translator. Learners still get something correct. */
  warnings: string[];
}

export interface LoadedTranslations {
  translations: Partial<Record<TranslatedLocale, Translation>>;
  files: string[];
  problems: string[];
}

/** Where a course keeps the translation of a lesson, or of everything else. */
export function translationFile(
  course: Course,
  locale: string,
  lessonId?: string,
): string[] {
  const folder = ['translations', locale];
  if (lessonId === undefined) return [...folder, 'course.yaml'];
  const unit = course.units.find(({ lessons }) =>
    lessons.some(({ id }) => id === lessonId),
  );
  return [...folder, 'units', unit?.id ?? '', `${lessonId}.yaml`];
}

/** Reads every translation of a course, and checks it against the English. */
export async function loadTranslations(
  directory: string,
  course: Course,
): Promise<LoadedTranslations> {
  const result: LoadedTranslations = {
    translations: {},
    files: [],
    problems: [],
  };
  for (const locale of await list(join(directory, 'translations'))) {
    if (!isTranslatedLocale(locale)) {
      result.problems.push(
        `translations/${locale}: add the language to src/domain/content/locales.ts first`,
      );
      continue;
    }
    result.translations[locale] = await loadTranslation(
      directory,
      course,
      locale,
      result,
    );
  }
  return result;
}

async function loadTranslation(
  directory: string,
  course: Course,
  locale: TranslatedLocale,
  { files, problems }: LoadedTranslations,
): Promise<Translation> {
  const warnings: string[] = [];
  const known = new Set<string>();

  /** Undefined when there is no file, or when it can't be used. */
  async function read<T>(path: string[], schema: z.ZodType<T>) {
    const file = join(directory, ...path);
    const name = relative(process.cwd(), file);
    known.add(join(...path));
    const source = await readFile(file, 'utf8').catch((error: unknown) => {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return undefined;
      throw error;
    });
    if (source === undefined) return { name, missing: true as const };
    files.push(file);
    try {
      const parsed = schema.safeParse(parse(source));
      if (parsed.success) return { name, data: parsed.data };
      for (const issue of parsed.error.issues) {
        problems.push(`${name}: ${issue.path.join(' > ')}: ${issue.message}`);
      }
    } catch (error) {
      problems.push(`${name}: ${(error as Error).message}`);
    }
    return { name };
  }

  function translateLesson(
    lesson: Lesson,
    name: string,
    { source, review, ...words }: z.infer<typeof lessonFileSchema>,
  ): Lesson | undefined {
    const english = lessonSource(lesson);
    const current = fingerprint(english);
    if (source.split('-')[0] !== current.split('-')[0]) {
      warnings.push(
        `${name}: the English lesson now works differently, so learners see it in English`,
      );
      return undefined;
    }
    const fitted = fitText(textOf(english), words);
    problems.push(...fitted.problems.map((problem) => `${name}: ${problem}`));
    if (fitted.problems.length > 0) return undefined;
    if (source !== current) {
      warnings.push(`${name}: the English text has changed`);
    }
    // Both the lesson and its translation need a review.
    const reviewed = review === 'reviewed' ? lesson.review : review;
    const translated = lessonSchema.safeParse({
      ...withText(lesson, fitted.text),
      review: reviewed,
    });
    if (translated.success) return translated.data;
    for (const { path, message } of translated.error.issues) {
      problems.push(`${name}: ${path.join(' > ')}: ${message}`);
    }
    return undefined;
  }

  const courseFile = await read(
    translationFile(course, locale),
    courseFileSchema,
  );
  if (courseFile.missing) problems.push(`${courseFile.name}: file not found`);
  let translated = course;
  if (courseFile.data) {
    const { source, ...words } = courseFile.data;
    const english = courseSource(course);
    const fitted = fitText(textOf(english), words);
    const notes = fitted.problems.map(
      (problem) => `${courseFile.name}: ${problem}`,
    );
    if (source === fingerprint(english)) problems.push(...notes);
    else {
      // New concepts appear in English until someone translates them.
      warnings.push(`${courseFile.name}: the English text has changed`);
      warnings.push(...notes);
    }
    translated = withText(course, fitted.text);
  }

  const untranslated: string[] = [];
  const units = [];
  for (const unit of translated.units) {
    const lessons: Lesson[] = [];
    for (const lesson of unit.lessons) {
      const file = await read(
        translationFile(course, locale, lesson.id),
        lessonFileSchema,
      );
      const words = file.data && translateLesson(lesson, file.name, file.data);
      if (!words) untranslated.push(lesson.id);
      lessons.push(words ?? lesson);
    }
    units.push({ ...unit, lessons });
  }

  const folder = join('translations', locale);
  for (const file of await list(join(directory, folder), true)) {
    const path = join(folder, file);
    if (!file.endsWith('.yaml') || known.has(path)) continue;
    problems.push(`${path}: no lesson has this name`);
  }
  return { course: { ...translated, units, locale, untranslated }, warnings };
}

async function list(folder: string, recursive = false): Promise<string[]> {
  const names = await readdir(folder, { recursive }).catch(
    (error: unknown): string[] => {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
      throw error;
    },
  );
  return names.filter((name) => !name.startsWith('.')).sort();
}
