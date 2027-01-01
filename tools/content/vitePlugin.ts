import { basename, resolve } from 'node:path';
import type { Plugin } from 'vite';
import { summariseCourse } from '../../src/domain/content/course.ts';
import {
  baseLocale,
  isTranslatedLocale,
  locales,
} from '../../src/domain/content/locales.ts';
import { highlightCourse } from './highlight.ts';
import { loadCourse, type LoadedCourse } from './load.ts';

const moduleId = 'virtual:content';
const internal = `\0${moduleId}`;

/**
 * Makes validated, highlighted course content importable by the app.
 *
 * The main module only lists the files. A catalogue per language describes
 * every course. Each course has one file per language, and one for what all
 * languages share, so that learners download only the courses they take.
 */
export function contentPlugin(directories: string[]): Plugin {
  const folders = new Map(
    directories.map((directory) => [basename(directory), resolve(directory)]),
  );
  return {
    name: 'ippo-content',
    resolveId: (id) => (id.startsWith(moduleId) ? `\0${id}` : undefined),
    async load(id) {
      if (!id.startsWith(internal)) return undefined;
      const [, folder, part = ''] = id.split('/');

      const load = async (directory: string) => {
        const loaded = await loadCourse(directory);
        loaded.files.forEach((file) => {
          this.addWatchFile(file);
        });
        return loaded;
      };
      const loadAll = () => Promise.all([...folders.values()].map(load));

      if (folder === undefined) {
        return listFiles([...folders.keys()], await loadAll());
      }
      if (folder === 'catalogue') {
        const summaries = (await loadAll()).map((loaded) =>
          summariseCourse(courseIn(loaded, part)),
        );
        return `export const catalogue = ${JSON.stringify(summaries)};`;
      }

      const loaded = await load(folders.get(folder) ?? folder);
      // Lets the app keep the file's own address for offline use.
      const url = 'export const url = import.meta.url;';
      if (part === 'assets') {
        const highlights = await highlightCourse(loaded.course);
        return [
          `export const highlights = ${JSON.stringify(highlights)};`,
          `export const images = ${JSON.stringify(loaded.images)};`,
          url,
        ].join('\n');
      }
      if (isTranslatedLocale(part)) {
        loaded.translations[part]?.warnings.forEach((warning) => {
          this.warn(warning);
        });
      }
      const course = JSON.stringify(courseIn(loaded, part));
      return [`export const course = ${course};`, url].join('\n');
    },
  };
}

/** A course in one language, or in English if it isn't translated. */
function courseIn({ course, translations }: LoadedCourse, locale: string) {
  return (
    (isTranslatedLocale(locale) ? translations[locale]?.course : undefined) ??
    course
  );
}

function listFiles(folders: string[], loaded: LoadedCourse[]): string {
  const load = (path: string) =>
    `() => import(${JSON.stringify(`${moduleId}/${path}`)})`;
  const courses = loaded.map(({ course, translations }, index) => {
    const folder = folders[index] ?? '';
    const texts = [baseLocale, ...Object.keys(translations)].map(
      (locale) => `${JSON.stringify(locale)}: ${load(`${folder}/${locale}`)}`,
    );
    return `{ id: ${JSON.stringify(course.id)}, texts: { ${texts.join(', ')} }, assets: ${load(`${folder}/assets`)} }`;
  });
  const catalogues = locales.map(
    (locale) => `${JSON.stringify(locale)}: ${load(`catalogue/${locale}`)}`,
  );
  return [
    `export const courses = [${courses.join(',\n')}];`,
    `export const catalogues = { ${catalogues.join(', ')} };`,
  ].join('\n');
}

/**
 * Names the built files. The service worker recognises the ones that only
 * some learners need by "course-". See vite.config.ts.
 */
export function chunkName(moduleId: string | null): string {
  const [, folder, part] =
    /virtual:content\/([^/]+)\/([^/]+)$/.exec(moduleId ?? '') ?? [];
  if (!folder || !part) return 'assets/[name]-[hash].js';
  return folder === 'catalogue'
    ? `assets/catalogue-${part}-[hash].js`
    : `assets/course-${folder}-${part}-[hash].js`;
}
