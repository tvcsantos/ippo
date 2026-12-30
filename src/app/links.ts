export const repositoryUrl = 'https://github.com/tvcsantos/ippo';

/** Opens a new GitHub issue that already says where the problem is. */
export function reportProblemUrl(language: string, step: string): string {
  const query = new URLSearchParams({
    title: `Problem in ${language}: ${step}`,
    body: `**Where:** ${language}, ${step}\n\n**What’s wrong?**\n\n`,
  });
  return `${repositoryUrl}/issues/new?${query.toString()}`;
}
