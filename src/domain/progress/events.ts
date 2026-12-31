import { z } from 'zod';
import { learningModeSchema } from '../content/schema.ts';

const base = {
  id: z.string().min(1),
  at: z.iso.datetime(),
  /** The learner's calendar date when it happened. */
  date: z.iso.date(),
  /** Minutes ahead of UTC, so that travel doesn't break a streak. */
  offset: z.int().optional(),
  /** Keeps events from the same moment in order. */
  seq: z.int().nonnegative(),
};

export const dailyGoals = [1, 2, 3] as const;

export const progressEventSchema = z.discriminatedUnion('type', [
  z.object({
    ...base,
    type: z.literal('goal-changed'),
    sessionsPerDay: z.literal(dailyGoals),
  }),
  z.object({
    ...base,
    type: z.literal('session-started'),
    sessionId: z.string().min(1),
    /** The course's ID. The name is older than courses on other subjects. */
    language: z.string(),
    mode: learningModeSchema,
    familiarLanguage: z.string().optional(),
    content: z.discriminatedUnion('kind', [
      z.object({ kind: z.literal('lesson'), lessonId: z.string() }),
      z.object({ kind: z.literal('review'), exercises: z.array(z.string()) }),
      /** Answers only suggest starting levels. They earn and lose nothing. */
      z.object({
        kind: z.literal('placement'),
        exercises: z.array(z.string()),
      }),
    ]),
  }),
  z.object({
    ...base,
    type: z.literal('exercise-answered'),
    sessionId: z.string(),
    language: z.string(),
    exercise: z.string(),
    /** Stored so the event keeps its meaning if the exercise is removed. */
    concepts: z.array(z.string()),
    correct: z.boolean(),
    /** 1 for the first attempt in the session. */
    attempt: z.int().positive(),
    /** The learner opened a hint or an explanation first. */
    assisted: z.boolean(),
  }),
  /** Recorded when the learner accepts the result of a placement quiz. */
  z.object({
    ...base,
    type: z.literal('levels-placed'),
    language: z.string(),
    levels: z.array(
      z.object({ concept: z.string(), level: z.int().min(0).max(5) }),
    ),
  }),
  z.object({
    ...base,
    type: z.literal('step-completed'),
    sessionId: z.string(),
    step: z.string(),
  }),
  z.object({
    ...base,
    type: z.literal('session-completed'),
    sessionId: z.string(),
  }),
]);

export type ProgressEvent = z.infer<typeof progressEventSchema>;
export type EventOf<T extends ProgressEvent['type']> = Extract<
  ProgressEvent,
  { type: T }
>;

/** An event before the store adds its ID, time and order. */
export type NewEvent = ProgressEvent extends infer E
  ? E extends ProgressEvent
    ? Omit<E, keyof typeof base>
    : never
  : never;
