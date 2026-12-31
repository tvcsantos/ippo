import type { Course, LearningMode } from '../domain/content/schema.ts';

type ModeDescriptions = Record<
  LearningMode,
  { name: string; description: string }
>;

/** For courses about programming. */
export const modeDescriptions: ModeDescriptions = {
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

/** For every other subject. The transition mode isn't offered there. */
const generalDescriptions: ModeDescriptions = {
  ...modeDescriptions,
  scratch: {
    name: 'From scratch',
    description: 'I’m new to this subject.',
  },
  experienced: {
    name: 'Some experience',
    description: 'I know the basics. Keep the explanations short.',
  },
  refresher: {
    name: 'Refresher',
    description: 'I know this subject. Start with the exercises.',
  },
};

export function modeDescriptionsFor(course: Course): ModeDescriptions {
  return course.codeLanguage === undefined
    ? generalDescriptions
    : modeDescriptions;
}
