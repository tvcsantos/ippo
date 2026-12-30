import type { LearningMode } from '../domain/content/schema.ts';

export const modeDescriptions: Record<
  LearningMode,
  { name: string; description: string }
> = {
  scratch: {
    name: 'From scratch',
    description: 'I’m new to programming.',
  },
  experienced: {
    name: 'Experienced developer',
    description: 'I can program, but this language is new to me.',
  },
  transition: {
    name: 'Language transition',
    description: 'Compare it with a language I already know.',
  },
  refresher: {
    name: 'Refresher',
    description: 'I know this language. Start with the exercises.',
  },
};

/** Languages a learner may already know. */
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
