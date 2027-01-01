/**
 * Starts the translation of a lesson with the English text to replace, or
 * marks an existing translation as up to date with the English version.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { stringify } from 'yaml';
import { findLesson } from '../src/domain/content/course.ts';
import { isTranslatedLocale } from '../src/domain/content/locales.ts';
import { loadEnglishCourse } from './content/load.ts';
import { translationFile } from './content/loadTranslations.ts';
import {
  courseSource,
  fingerprint,
  lessonSource,
  textOf,
} from './content/translation.ts';

const [directory, locale, lessonId] = process.argv.slice(2);
if (!directory || !locale) {
  throw new Error('Use: npm run translation -- content/ai pt-PT [lesson-id]');
}
if (!isTranslatedLocale(locale)) {
  throw new Error(`Add "${locale}" to src/domain/content/locales.ts first`);
}

const { course } = await loadEnglishCourse(directory);
const lesson = lessonId ? findLesson(course, lessonId) : undefined;
if (lessonId && !lesson) throw new Error(`There is no lesson "${lessonId}"`);

const source = lesson ? lessonSource(lesson) : courseSource(course);
const version = fingerprint(source);
const file = join(directory, ...translationFile(course, locale, lessonId));
const existing = await readFile(file, 'utf8').catch(() => undefined);

if (existing === undefined) {
  await mkdir(dirname(file), { recursive: true });
  const words = {
    source: version,
    ...(lesson && { review: 'unreviewed' }),
    ...textOf(source),
  };
  await writeFile(file, stringify(words, { lineWidth: 0 }));
  console.log(`${file}: created. Replace the English text in it.`);
} else {
  await writeFile(file, existing.replace(/^source:.*$/m, `source: ${version}`));
  console.log(`${file}: marked as up to date with the English text.`);
}
