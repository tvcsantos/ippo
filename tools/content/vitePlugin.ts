import { basename, resolve } from 'node:path';
import type { Plugin } from 'vite';
import {
  baseLocale,
  isTranslatedLocale,
} from '../../src/domain/content/locales.ts';
import { highlightCourse } from './highlight.ts';
import { loadCourse } from './load.ts';

const moduleId = 'virtual:content';
const internal = `\0${moduleId}`;

/**
 * Makes validated, highlighted course content importable by the app.
 *
 * The main module only lists the courses. Each course has one module per
 * language, and one for what all languages share, so that a learner downloads
 * only the language they read.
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

      if (folder === undefined) {
        const courses = await Promise.all(
          [...folders].map(async ([name, directory]) => {
            const { course, translations } = await load(directory);
            const loader = (other: string) =>
              `() => import(${JSON.stringify(`${moduleId}/${name}/${other}`)})`;
            const texts = [baseLocale, ...Object.keys(translations)].map(
              (locale) => `${JSON.stringify(locale)}: ${loader(locale)}`,
            );
            return `{ id: ${JSON.stringify(course.id)}, texts: { ${texts.join(', ')} }, assets: ${loader('assets')} }`;
          }),
        );
        return `export const courses = [${courses.join(',\n')}];`;
      }

      const { course, images, translations } = await load(
        folders.get(folder) ?? folder,
      );
      if (part === 'assets') {
        return [
          `export const highlights = ${JSON.stringify(await highlightCourse(course))};`,
          `export const images = ${JSON.stringify(images)};`,
        ].join('\n');
      }
      const translation = isTranslatedLocale(part)
        ? translations[part]
        : undefined;
      translation?.warnings.forEach((warning) => {
        this.warn(warning);
      });
      return [
        `export const course = ${JSON.stringify(translation?.course ?? course)};`,
        // Lets the app keep its own address for offline use.
        'export const url = import.meta.url;',
      ].join('\n');
    },
  };
}

/**
 * Names the files that only some learners need, so that the service worker can
 * tell them apart. See vite.config.ts.
 */
export function translationChunk(moduleId: string | null): string | undefined {
  const [, name, locale = ''] =
    /(?:virtual:content\/([^/]+)|\/messages)\/([\w-]+?)(?:\.ts)?$/.exec(
      moduleId ?? '',
    ) ?? [];
  return isTranslatedLocale(locale)
    ? `assets/translation-${locale}-${name ?? 'app'}-[hash].js`
    : undefined;
}
