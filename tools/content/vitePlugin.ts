import { resolve } from 'node:path';
import type { Plugin } from 'vite';
import { highlightCourse } from './highlight.ts';
import { loadCourse } from './load.ts';

const moduleId = 'virtual:content';

/** Makes validated, highlighted course content importable by the app. */
export function contentPlugin(directories: string[]): Plugin {
  return {
    name: 'ippo-content',
    resolveId: (id) => (id === moduleId ? `\0${moduleId}` : undefined),
    async load(id) {
      if (id !== `\0${moduleId}`) return undefined;
      const loaded = await Promise.all(
        directories.map((directory) => loadCourse(resolve(directory))),
      );
      loaded
        .flatMap(({ files }) => files)
        .forEach((file) => {
          this.addWatchFile(file);
        });
      const courses = loaded.map(({ course }) => course);
      const highlights = Object.fromEntries(
        await Promise.all(
          courses.map(async (c) => [c.id, await highlightCourse(c)] as const),
        ),
      );
      const images = Object.fromEntries(
        loaded.map(({ course, images }) => [course.id, images]),
      );
      return [
        `export const courses = ${JSON.stringify(courses)};`,
        `export const highlights = ${JSON.stringify(highlights)};`,
        `export const images = ${JSON.stringify(images)};`,
      ].join('\n');
    },
  };
}
