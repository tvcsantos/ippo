/** Languages a learner may already know, and that comparisons can use. */
export const familiarLanguages: Record<string, string> = {
  kotlin: 'Kotlin',
  java: 'Java',
  python: 'Python',
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  swift: 'Swift',
  go: 'Go',
  cpp: 'C++',
};

export function languageName(id: string): string {
  return familiarLanguages[id] ?? id;
}
