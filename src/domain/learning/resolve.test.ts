import { expect, it } from 'vitest';
import { lessonSchema, type LearningMode } from '../content/schema.ts';
import { resolveLesson } from './resolve.ts';

const exercise = {
  type: 'predict-output',
  concepts: ['moves'],
  difficulty: 1,
  prompt: 'Prompt',
  hint: 'Hint',
  explanation: 'Explanation',
  snippet: { code: 'code', expect: { output: 'x' } },
  explainedBy: 'idea',
};
const lesson = lessonSchema.parse({
  id: 'example',
  title: 'Example',
  summary: 'Summary',
  minutes: 3,
  concepts: ['moves'],
  review: 'unreviewed',
  steps: [
    {
      id: 'idea',
      type: 'explanation',
      title: 'Full',
      body: 'Full body',
      variants: { experienced: { title: 'Concise' } },
      comparisons: { kotlin: { body: 'In Kotlin' } },
    },
    { ...exercise, id: 'basics', modes: ['scratch'] },
    { ...exercise, id: 'everyone' },
  ],
});

const refs = (mode: LearningMode) =>
  resolveLesson(lesson, { mode }).map((step) => step.ref);
const first = (mode: LearningMode, familiarLanguage?: string) =>
  resolveLesson(lesson, { mode, familiarLanguage })[0];

it('selects steps for each mode', () => {
  expect(refs('scratch')).toEqual([
    'example/idea',
    'example/basics',
    'example/everyone',
  ]);
  expect(refs('experienced')).toEqual(['example/idea', 'example/everyone']);
  expect(refs('transition')).toEqual(['example/idea', 'example/everyone']);
  expect(refs('refresher')).toEqual(['example/everyone']);
});

it('adapts explanations and keeps the parts a variant leaves out', () => {
  expect(first('scratch')?.step).toMatchObject({ title: 'Full' });
  expect(first('transition')?.step).toMatchObject({
    title: 'Concise',
    body: 'Full body',
  });
});

it('adds comparisons only in transition mode, when they exist', () => {
  expect(first('transition', 'kotlin')?.comparison?.body).toBe('In Kotlin');
  expect(first('transition', 'go')?.comparison).toBeUndefined();
  expect(first('experienced', 'kotlin')?.comparison).toBeUndefined();
});

it('offers the explanation as a reminder in refresher mode', () => {
  expect(first('refresher')).toMatchObject({
    reminder: { step: { title: 'Concise' } },
  });
});
