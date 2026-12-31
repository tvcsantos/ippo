import {
  conceptSchema,
  lessonSchema,
  type Course,
  type LearningMode,
} from '../../src/domain/content/schema.ts';
import { addDays } from '../../src/domain/localDate.ts';
import {
  deriveProgress,
  type Progress,
} from '../../src/domain/progress/derive.ts';
import type {
  NewEvent,
  ProgressEvent,
} from '../../src/domain/progress/events.ts';

/** Lesson "one" teaches a, "two" teaches b (needs a), "three" c (needs b). */
export const course: Course = {
  id: 'rust',
  name: 'Rust',
  summary: 'Summary',
  codeLanguage: 'rust',
  concepts: [
    { id: 'a', prerequisites: [] },
    { id: 'b', prerequisites: ['a'] },
    { id: 'c', prerequisites: ['b'] },
  ].map((concept) =>
    conceptSchema.parse({ ...concept, name: concept.id, summary: 'Summary' }),
  ),
  placement: [],
  units: [
    {
      id: 'unit',
      title: 'Unit',
      summary: 'Summary',
      lessons: [lesson('one', 'a'), lesson('two', 'b'), lesson('three', 'c')],
    },
  ],
};

/** One exercise per difficulty: easy, medium and hard. */
function lesson(id: string, concept: string) {
  return lessonSchema.parse({
    id,
    title: id,
    summary: 'Summary',
    minutes: 3,
    concepts: [concept],
    review: 'unreviewed',
    steps: ['easy', 'medium', 'hard'].map((stepId, index) => ({
      id: stepId,
      type: 'true-false',
      concepts: [concept],
      difficulty: index + 1,
      prompt: 'Prompt',
      hint: 'Hint',
      explanation: 'Explanation',
      answer: true,
      feedback: 'Feedback',
    })),
  });
}

interface Answer {
  exercise: string;
  concept?: string;
  correct?: boolean;
  attempt?: number;
  assisted?: boolean;
}

/** Builds a learning history one session at a time. */
export class Learner {
  readonly events: ProgressEvent[] = [];
  mode: LearningMode = 'scratch';
  date: string;
  offset = 0;
  private sessions = 0;

  constructor(date = '2026-01-01') {
    this.date = date;
  }

  wait(days: number): this {
    this.date = addDays(this.date, days);
    return this;
  }

  record(event: NewEvent): this {
    const seq = this.events.length;
    this.events.push({
      ...event,
      id: `event-${seq}`,
      at: new Date(
        Date.parse(`${this.date}T12:00:00Z`) - this.offset * 60_000,
      ).toISOString(),
      date: this.date,
      offset: this.offset,
      seq,
    } as ProgressEvent);
    return this;
  }

  lesson(lessonId: string, answers: Answer[] = [], finish = true): this {
    return this.session({ kind: 'lesson', lessonId }, answers, finish);
  }

  review(answers: Answer[], finish = true): this {
    const exercises = answers.map((answer) => answer.exercise);
    return this.session({ kind: 'review', exercises }, answers, finish);
  }

  placement(answers: Answer[]): this {
    const exercises = answers.map((answer) => answer.exercise);
    return this.session({ kind: 'placement', exercises }, answers, true);
  }

  get progress(): Progress {
    return deriveProgress(this.events);
  }

  level(concept: string): number | undefined {
    return this.progress.mastery.get(`rust:${concept}`)?.level;
  }

  private session(
    content: Extract<NewEvent, { type: 'session-started' }>['content'],
    answers: Answer[],
    finish: boolean,
  ): this {
    const sessionId = `session-${++this.sessions}`;
    this.record({
      type: 'session-started',
      sessionId,
      language: 'rust',
      mode: this.mode,
      content,
    });
    for (const answer of answers) {
      this.record({
        type: 'exercise-answered',
        sessionId,
        language: 'rust',
        exercise: answer.exercise,
        concepts: [answer.concept ?? conceptOf(answer.exercise)],
        correct: answer.correct ?? true,
        attempt: answer.attempt ?? 1,
        assisted: answer.assisted ?? false,
      });
    }
    return finish
      ? this.record({ type: 'session-completed', sessionId })
      : this;
  }
}

function conceptOf(exercise: string): string {
  const lessonId = exercise.split('/')[0];
  return (
    course.units[0]?.lessons.find(({ id }) => id === lessonId)?.concepts[0] ??
    ''
  );
}
