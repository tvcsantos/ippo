import { createContext, useContext } from 'react';
import { courses, type CourseAssets } from 'virtual:content';
import type { Locale } from '../domain/content/locales.ts';
import type { Course } from '../domain/content/schema.ts';

/** A course with its lessons, downloaded once the learner starts it. */
export interface LoadedCourse {
  course: Course;
  assets: CourseAssets;
  /** Addresses of its files, to keep them for offline use. */
  files: string[];
}

/**
 * Loads a course in a language, or in another one rather than not at all. The
 * learner may be offline after changing the language.
 */
export async function loadCourse(
  id: string,
  locale: Locale,
): Promise<LoadedCourse> {
  const files = courses.find((course) => course.id === id);
  if (!files) throw new Error(`There is no course "${id}"`);
  const { texts } = files;
  const wanted = texts[locale] ?? texts.en;
  const others = Object.values(texts).filter((load) => load !== wanted);

  const assets = await files.assets();
  let problem: unknown;
  for (const load of [wanted, ...others]) {
    try {
      const { course, url } = await load();
      return { course, assets, files: [url, assets.url] };
    } catch (error) {
      // The first one says what went wrong with the file they need.
      problem ??= error;
    }
  }
  throw problem;
}

export interface Courses {
  loaded: Partial<Record<string, LoadedCourse>>;
  /** Courses that couldn't be downloaded, by ID. */
  failed: string[];
}

export const CoursesContext = createContext<Courses>({
  loaded: {},
  failed: [],
});

export function useCourses(): Courses {
  return useContext(CoursesContext);
}
