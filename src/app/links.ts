export const repositoryUrl = 'https://github.com/tvcsantos/ippo';

/** Opens a new GitHub issue that already says where the problem is. */
export function reportProblemUrl(language: string, step: string): string {
  const query = new URLSearchParams({
    template: 'lesson-mistake.yml',
    title: `Lesson: ${step}`,
    where: `${language}, ${step}`,
  });
  return `${repositoryUrl}/issues/new?${query.toString()}`;
}
