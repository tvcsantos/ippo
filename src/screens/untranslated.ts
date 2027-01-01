import { allLessons, courseLocale } from '../domain/content/course.ts';
import type { Locale } from '../domain/content/locales.ts';
import type { Course } from '../domain/content/schema.ts';
import type { Messages } from '../messages/index.ts';

/** Says how much of a course isn't in the learner's language, if any. */
export function untranslatedNote(
  course: Course,
  locale: Locale,
  { language }: Messages,
): string | undefined {
  const missing = course.untranslated?.length ?? 0;
  if (
    courseLocale(course) !== locale ||
    missing === allLessons(course).length
  ) {
    return language.courseInEnglish;
  }
  return missing > 0 ? language.lessonsInEnglish(missing) : undefined;
}
