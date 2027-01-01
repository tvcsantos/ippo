import { baseLocale, type Locale } from '../domain/content/locales.ts';

export const repositoryUrl = 'https://github.com/tvcsantos/ippo';

/** Opens a new GitHub issue that already says where the problem is. */
export function reportProblemUrl(
  language: string,
  step: string,
  locale: Locale = baseLocale,
): string {
  const translation = locale === baseLocale ? '' : ` (${locale})`;
  const query = new URLSearchParams({
    template: 'lesson-mistake.yml',
    title: `Lesson: ${step}`,
    where: `${language}, ${step}${translation}`,
  });
  return `${repositoryUrl}/issues/new?${query.toString()}`;
}
