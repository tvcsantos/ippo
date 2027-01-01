import { z } from 'zod';
import { blankParts } from '../exercises/blanks.ts';
import {
  acceptedOrders,
  sameOrder,
  splitAroundBlocks,
} from '../exercises/reorder.ts';
import type { Locale } from './locales.ts';

const idPattern = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** Saved progress refers to these, so renaming one starts that part again. */
export const idSchema = z
  .string()
  .regex(idPattern, 'Use lowercase words separated by hyphens');
const text = z.string().trim().min(1);

export const learningModes = [
  'scratch',
  'experienced',
  'transition',
  'refresher',
] as const;
export const learningModeSchema = z.enum(learningModes);
export type LearningMode = z.infer<typeof learningModeSchema>;

/** What the real compiler must do with a snippet. */
export const expectationSchema = z.union([
  z.strictObject({ compiles: z.literal(true) }),
  z.strictObject({ output: z.string() }),
  z.strictObject({ error: text }),
]);
export type Expectation = z.infer<typeof expectationSchema>;

export const snippetSchema = z.strictObject({
  code: text,
  expect: expectationSchema,
});
export type Snippet = z.infer<typeof snippetSchema>;

/** A drawing from the course's `images` folder. */
export const imageSchema = z.strictObject({
  file: z
    .string()
    .regex(
      /^[a-z0-9]+(-[a-z0-9]+)*\.svg$/,
      'Use an SVG file named in lowercase words separated by hyphens',
    ),
  /** Says what the drawing shows, for learners who can't see it. */
  alt: text,
  caption: text.optional(),
  /** The words in the drawing, by the English ones. Set while building. */
  labels: z.record(z.string(), text).optional(),
});
export type Image = z.infer<typeof imageSchema>;

/** Optional notes keyed by the language the learner already knows. */
const comparisonSchema = z.strictObject({
  body: text,
  code: text.optional(),
});
export type Comparison = z.infer<typeof comparisonSchema>;
const comparisonsSchema = z.record(idSchema, comparisonSchema);

const stepBase = {
  id: idSchema,
  /** Modes that include the step. Every mode does when omitted. */
  modes: z.array(learningModeSchema).min(1).optional(),
  comparisons: comparisonsSchema.optional(),
};

const explanationText = {
  title: text,
  body: text,
  image: imageSchema.optional(),
  snippet: snippetSchema.optional(),
};

export const explanationSchema = z.strictObject({
  ...stepBase,
  type: z.literal('explanation'),
  ...explanationText,
  variants: z
    .partialRecord(
      learningModeSchema,
      z.strictObject(explanationText).partial(),
    )
    .optional(),
});
export type Explanation = z.infer<typeof explanationSchema>;

const exerciseBase = {
  ...stepBase,
  concepts: z.array(idSchema).min(1),
  difficulty: z.int().min(1).max(3),
  prompt: text,
  image: imageSchema.optional(),
  hint: text,
  /** Shown once the learner has the answer. */
  explanation: text,
  /** The explanation step that teaches this. */
  explainedBy: idSchema.optional(),
};

const optionsSchema = z
  .array(
    z.strictObject({
      id: idSchema,
      text,
      /** Why this option is wrong, without giving the answer away. */
      feedback: text.optional(),
    }),
  )
  .min(2);

export const multipleChoiceSchema = z
  .strictObject({
    ...exerciseBase,
    type: z.literal('multiple-choice'),
    snippet: snippetSchema.optional(),
    options: optionsSchema,
    answer: idSchema,
  })
  .refine((e) => e.options.some((option) => option.id === e.answer), {
    path: ['answer'],
    message: 'The answer must be one of the options',
  })
  .refine(
    (e) =>
      e.options.every((o) => o.id === e.answer || o.feedback !== undefined),
    { path: ['options'], message: 'Every wrong option needs feedback' },
  );
export type MultipleChoice = z.infer<typeof multipleChoiceSchema>;

export const multipleAnswerSchema = z
  .strictObject({
    ...exerciseBase,
    type: z.literal('multiple-answer'),
    snippet: snippetSchema.optional(),
    options: optionsSchema,
    /** Every correct option. */
    answers: z.array(idSchema).min(1),
  })
  .refine(
    (e) =>
      e.answers.every((id) => e.options.some((option) => option.id === id)),
    { path: ['answers'], message: 'Every answer must be one of the options' },
  )
  .refine(
    (e) =>
      e.options.every(
        (o) => e.answers.includes(o.id) || o.feedback !== undefined,
      ),
    { path: ['options'], message: 'Every wrong option needs feedback' },
  );
export type MultipleAnswer = z.infer<typeof multipleAnswerSchema>;

export const trueFalseSchema = z.strictObject({
  ...exerciseBase,
  type: z.literal('true-false'),
  /** The prompt is the statement to judge. */
  snippet: snippetSchema.optional(),
  answer: z.boolean(),
  /** Shown after a wrong answer. */
  feedback: text,
});
export type TrueFalse = z.infer<typeof trueFalseSchema>;

export const fillCodeSchema = z
  .strictObject({
    ...exerciseBase,
    type: z.literal('fill-code'),
    /** The code contains one [[blank-id]] marker per blank. */
    snippet: snippetSchema,
    blanks: z.record(
      idSchema,
      z.strictObject({ label: text, accept: z.array(text).min(1) }),
    ),
  })
  .refine((e) => Object.keys(e.blanks).length > 0, {
    path: ['blanks'],
    message: 'Add at least one blank',
  })
  .refine(
    (e) =>
      Object.keys(e.blanks).every(
        (id) => e.snippet.code.split(`[[${id}]]`).length === 2,
      ),
    {
      path: ['snippet', 'code'],
      message: 'Each blank must appear exactly once as [[blank-id]]',
    },
  );
export type FillCode = z.infer<typeof fillCodeSchema>;

export const predictOutputSchema = z.strictObject({
  ...exerciseBase,
  type: z.literal('predict-output'),
  /** The expected output is also the answer. */
  snippet: z.strictObject({
    code: text,
    expect: z.strictObject({ output: text }),
  }),
});
export type PredictOutput = z.infer<typeof predictOutputSchema>;

function isPermutation(ids: string[], items: { id: string }[]): boolean {
  return sameOrder(ids.toSorted(), items.map((item) => item.id).toSorted());
}

function areDistinct(values: string[]): boolean {
  return new Set(values).size === values.length;
}

export const reorderCodeSchema = z
  .strictObject({
    ...exerciseBase,
    type: z.literal('reorder-code'),
    /** The code has a [[blocks]] line, indented as the blocks should be. */
    snippet: z.strictObject({
      code: text,
      expect: z.strictObject({ output: text }),
    }),
    /** In the correct order. */
    blocks: z
      .array(z.strictObject({ id: idSchema, code: text }))
      .min(3)
      .max(5),
    /** Other orders that also work. The snippet checker finds missing ones. */
    alternatives: z.array(z.array(idSchema)).optional(),
    /** The order shown at first. */
    start: z.array(idSchema),
  })
  .refine((e) => splitAroundBlocks(e.snippet.code) !== undefined, {
    path: ['snippet', 'code'],
    message: 'Add a line that contains only [[blocks]]',
  })
  .refine(
    (e) =>
      areDistinct(e.blocks.map((block) => block.id)) &&
      areDistinct(e.blocks.map((block) => block.code)),
    { path: ['blocks'], message: 'Blocks must differ from each other' },
  )
  .refine(
    (e) =>
      [e.start, ...(e.alternatives ?? [])].every((order) =>
        isPermutation(order, e.blocks),
      ),
    { path: ['start'], message: 'Every order must list each block once' },
  )
  .refine((e) => !acceptedOrders(e).some((o) => sameOrder(o, e.start)), {
    path: ['start'],
    message: 'The starting order must not already be correct',
  });
export type ReorderCode = z.infer<typeof reorderCodeSchema>;

export const matchPairsSchema = z
  .strictObject({
    ...exerciseBase,
    type: z.literal('match-pairs'),
    pairs: z
      .array(z.strictObject({ id: idSchema, left: text, right: text }))
      .min(3)
      .max(5),
    /** The order of the right-hand side, by pair ID. */
    start: z.array(idSchema),
  })
  .refine(
    (e) =>
      areDistinct(e.pairs.map((pair) => pair.id)) &&
      areDistinct(e.pairs.map((pair) => pair.left)) &&
      areDistinct(e.pairs.map((pair) => pair.right)),
    { path: ['pairs'], message: 'Pairs must differ from each other' },
  )
  .refine((e) => isPermutation(e.start, e.pairs), {
    path: ['start'],
    message: 'The starting order must list each pair once',
  })
  .refine(
    (e) =>
      !sameOrder(
        e.start,
        e.pairs.map((pair) => pair.id),
      ),
    { path: ['start'], message: 'Both sides must not be in the same order' },
  );
export type MatchPairs = z.infer<typeof matchPairsSchema>;

/** Words or numbers to type into a sentence. */
export const fillTextSchema = z
  .strictObject({
    ...exerciseBase,
    type: z.literal('fill-text'),
    /** Contains one [[blank-id]] marker per blank. */
    text,
    blanks: z.record(
      idSchema,
      z.strictObject({ label: text, accept: z.array(text).min(1) }),
    ),
    /** Shown after a wrong answer. */
    feedback: text,
  })
  .refine(
    (e) => {
      const markers = blankParts(e.text).filter((_, index) => index % 2 === 1);
      return (
        markers.length > 0 &&
        sameOrder(markers.toSorted(), Object.keys(e.blanks).toSorted())
      );
    },
    {
      path: ['text'],
      message: 'Each blank must appear exactly once as [[blank-id]]',
    },
  );
export type FillText = z.infer<typeof fillTextSchema>;

const itemOrders = (e: {
  items: { id: string }[];
  alternatives?: string[][] | undefined;
}) => acceptedOrders({ blocks: e.items, alternatives: e.alternatives });

export const orderItemsSchema = z
  .strictObject({
    ...exerciseBase,
    type: z.literal('order-items'),
    /** In the correct order. */
    items: z
      .array(z.strictObject({ id: idSchema, text }))
      .min(3)
      .max(5),
    /** Other orders that are also right. */
    alternatives: z.array(z.array(idSchema)).optional(),
    /** The order shown at first. */
    start: z.array(idSchema),
  })
  .refine(
    (e) =>
      areDistinct(e.items.map((item) => item.id)) &&
      areDistinct(e.items.map((item) => item.text)),
    { path: ['items'], message: 'Items must differ from each other' },
  )
  .refine(
    (e) =>
      [e.start, ...(e.alternatives ?? [])].every((order) =>
        isPermutation(order, e.items),
      ),
    { path: ['start'], message: 'Every order must list each item once' },
  )
  .refine((e) => !itemOrders(e).some((order) => sameOrder(order, e.start)), {
    path: ['start'],
    message: 'The starting order must not already be correct',
  });
export type OrderItems = z.infer<typeof orderItemsSchema>;

export const exerciseSchema = z.discriminatedUnion('type', [
  multipleChoiceSchema,
  multipleAnswerSchema,
  trueFalseSchema,
  fillCodeSchema,
  predictOutputSchema,
  reorderCodeSchema,
  matchPairsSchema,
  fillTextSchema,
  orderItemsSchema,
]);
export type Exercise = z.infer<typeof exerciseSchema>;
export type ExerciseType = Exercise['type'];

export const stepSchema = z.discriminatedUnion('type', [
  explanationSchema,
  exerciseSchema,
]);
export type Step = z.infer<typeof stepSchema>;

export const lessonSchema = z.strictObject({
  id: idSchema,
  title: text,
  summary: text,
  minutes: z.int().min(3).max(10),
  concepts: z.array(idSchema).min(1),
  review: z.enum(['unreviewed', 'reviewed']),
  steps: z.array(stepSchema).min(1),
});
export type Lesson = z.infer<typeof lessonSchema>;

export const unitSchema = z.strictObject({
  id: idSchema,
  title: text,
  summary: text,
  /** Lesson IDs in order. Each has a matching file beside the unit. */
  lessons: z.array(idSchema).min(1),
});

export const conceptSchema = z.strictObject({
  id: idSchema,
  name: text,
  summary: text,
  prerequisites: z.array(idSchema).default([]),
});
export type Concept = z.infer<typeof conceptSchema>;

export const courseSchema = z.strictObject({
  formatVersion: z.literal(1),
  id: idSchema,
  name: text,
  summary: text,
  /** Colours the code. Only courses about programming have one. */
  codeLanguage: idSchema.optional(),
  units: z.array(idSchema).min(1),
  /** Exercises for the placement quiz, such as "moves/keep-both". */
  placement: z.array(z.string()).default([]),
});

export interface Unit {
  id: string;
  title: string;
  summary: string;
  lessons: Lesson[];
}

/** What the app knows about a course before downloading its lessons. */
export interface CourseSummary extends Pick<
  Course,
  'id' | 'name' | 'summary' | 'codeLanguage' | 'placement' | 'locale'
> {
  lessonCount: number;
  /** Lessons that aren't in the language of the course. */
  untranslatedCount: number;
  /** Languages with at least one comparison in the course. */
  comparisonLanguages: string[];
}

export interface Course {
  id: string;
  name: string;
  summary: string;
  /** Missing when the course isn't about programming. */
  codeLanguage?: string | undefined;
  concepts: Concept[];
  units: Unit[];
  /** Empty when the course has no placement quiz yet. */
  placement: string[];
  /** The language of the texts. English when omitted. */
  locale?: Locale | undefined;
  /** Lessons of a translated course that are still in English, by ID. */
  untranslated?: string[] | undefined;
}
