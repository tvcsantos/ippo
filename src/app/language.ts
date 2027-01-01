import { createContext, useContext } from 'react';
import { courses, type CourseAssets } from 'virtual:content';
import {
  baseLocale,
  matchLocale,
  type Locale,
} from '../domain/content/locales.ts';
import type { Course } from '../domain/content/schema.ts';
import { en } from '../messages/en.ts';
import { loadMessages, type Messages } from '../messages/index.ts';

/** Everything that depends on the language the learner reads. */
export interface Language {
  locale: Locale;
  messages: Messages;
  courses: Course[];
  /** What a course has in common in every language, by course ID. */
  assets: Record<string, CourseAssets>;
  /** Files to keep for offline use. English ones are always kept. */
  files: string[];
}

/** Loads the app and the lessons in one language. */
export async function loadLanguage(locale: Locale): Promise<Language> {
  const [{ messages, url }, texts, assets] = await Promise.all([
    loadMessages(locale),
    Promise.all(
      courses.map(async ({ texts }) => {
        const load = texts[locale];
        return load
          ? { ...(await load()), translated: locale !== baseLocale }
          : { ...(await texts.en()), translated: false };
      }),
    ),
    Promise.all(
      courses.map(
        async (course) => [course.id, await course.assets()] as const,
      ),
    ),
  ]);
  return {
    locale,
    messages,
    courses: texts.map(({ course }) => course),
    assets: Object.fromEntries(assets),
    files: [
      ...(url ? [url] : []),
      ...texts.flatMap((text) => (text.translated ? [text.url] : [])),
    ],
  };
}

/** The language of the browser, until the learner chooses one. */
export function browserLocale(): Locale {
  return matchLocale(navigator.languages);
}

export const LanguageContext = createContext<Language>({
  locale: baseLocale,
  messages: en,
  courses: [],
  assets: {},
  files: [],
});

export function useLanguage(): Language {
  return useContext(LanguageContext);
}

export function useMessages(): Messages {
  return useLanguage().messages;
}

/** Finds courses in the learner's language. */
export function useCourses() {
  const { courses } = useLanguage();
  return {
    courses,
    findCourse: (id: string) => courses.find((course) => course.id === id),
  };
}
