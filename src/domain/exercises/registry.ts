import type {
  Exercise,
  ExerciseType,
  FillCode,
  MatchPairs,
  MultipleAnswer,
  MultipleChoice,
  PredictOutput,
  ReorderCode,
  TrueFalse,
} from '../content/schema.ts';
import { sameCode, sameOutput } from './normalise.ts';
import { acceptedOrders, sameOrder } from './reorder.ts';

export interface Evaluation {
  correct: boolean;
  /** Explains a mistake without revealing the answer. */
  feedback?: string | undefined;
}

export interface ExerciseHandler<E, A> {
  initialAnswer(exercise: E): A;
  isAnswered(exercise: E, answer: A): boolean;
  evaluate(exercise: E, answer: A): Evaluation;
  solution(exercise: E): A;
}

export interface AnswerByType {
  'multiple-choice': string | null;
  'multiple-answer': string[];
  'true-false': boolean | null;
  'fill-code': Record<string, string>;
  'predict-output': string;
  'reorder-code': string[];
  /** Right-hand pair ID by left-hand pair ID. */
  'match-pairs': Record<string, string>;
}
export type Answer = AnswerByType[ExerciseType];

export type ExerciseOf<T extends ExerciseType> = Extract<Exercise, { type: T }>;

const multipleChoice: ExerciseHandler<MultipleChoice, string | null> = {
  initialAnswer: () => null,
  isAnswered: (_, answer) => answer !== null,
  evaluate: (exercise, answer) => ({
    correct: answer === exercise.answer,
    feedback: exercise.options.find((o) => o.id === answer)?.feedback,
  }),
  solution: (exercise) => exercise.answer,
};

const multipleAnswer: ExerciseHandler<MultipleAnswer, string[]> = {
  initialAnswer: () => [],
  isAnswered: (_, answer) => answer.length > 0,
  evaluate: (exercise, answer) => {
    const wrong = exercise.options.find(
      ({ id }) => answer.includes(id) && !exercise.answers.includes(id),
    );
    if (wrong) return { correct: false, feedback: wrong.feedback };
    return exercise.answers.every((id) => answer.includes(id))
      ? { correct: true }
      : {
          correct: false,
          feedback: 'What you chose is right, but something is missing.',
        };
  },
  solution: (exercise) => exercise.answers,
};

const trueFalse: ExerciseHandler<TrueFalse, boolean | null> = {
  initialAnswer: () => null,
  isAnswered: (_, answer) => answer !== null,
  evaluate: (exercise, answer) =>
    answer === exercise.answer
      ? { correct: true }
      : { correct: false, feedback: exercise.feedback },
  solution: (exercise) => exercise.answer,
};

const fillCode: ExerciseHandler<FillCode, Record<string, string>> = {
  initialAnswer: (exercise) =>
    Object.fromEntries(Object.keys(exercise.blanks).map((id) => [id, ''])),
  isAnswered: (exercise, answer) =>
    Object.keys(exercise.blanks).every((id) => answer[id]?.trim()),
  evaluate: (exercise, answer) => ({
    correct: Object.entries(exercise.blanks).every(([id, blank]) =>
      blank.accept.some((code) => sameCode(code, answer[id] ?? '')),
    ),
  }),
  solution: (exercise) =>
    Object.fromEntries(
      Object.entries(exercise.blanks).map(([id, blank]) => [
        id,
        blank.accept[0] ?? '',
      ]),
    ),
};

const predictOutput: ExerciseHandler<PredictOutput, string> = {
  initialAnswer: () => '',
  isAnswered: (_, answer) => answer.trim() !== '',
  evaluate: (exercise, answer) => ({
    correct: sameOutput(exercise.snippet.expect.output, answer),
  }),
  solution: (exercise) => exercise.snippet.expect.output,
};

const reorderCode: ExerciseHandler<ReorderCode, string[]> = {
  initialAnswer: (exercise) => exercise.start,
  isAnswered: () => true,
  evaluate: (exercise, answer) => ({
    correct: acceptedOrders(exercise).some((order) => sameOrder(order, answer)),
  }),
  solution: (exercise) => exercise.blocks.map((block) => block.id),
};

const matchPairs: ExerciseHandler<MatchPairs, Record<string, string>> = {
  initialAnswer: () => ({}),
  isAnswered: (exercise, answer) =>
    exercise.pairs.every(({ id }) => answer[id] !== undefined),
  evaluate: (exercise, answer) => {
    const total = exercise.pairs.length;
    const right = exercise.pairs.filter(({ id }) => answer[id] === id).length;
    return right === total
      ? { correct: true }
      : {
          correct: false,
          feedback: `${right} of ${total} pairs are right. Which would you change?`,
        };
  },
  solution: (exercise) =>
    Object.fromEntries(exercise.pairs.map(({ id }) => [id, id])),
};

const handlers: {
  [T in ExerciseType]: ExerciseHandler<ExerciseOf<T>, AnswerByType[T]>;
} = {
  'multiple-choice': multipleChoice,
  'multiple-answer': multipleAnswer,
  'true-false': trueFalse,
  'fill-code': fillCode,
  'predict-output': predictOutput,
  'reorder-code': reorderCode,
  'match-pairs': matchPairs,
};

/** The evaluator for an exercise. Answers must come from the same handler. */
export function handlerFor(
  exercise: Exercise,
): ExerciseHandler<Exercise, Answer> {
  // The type field guarantees the match, which TypeScript cannot express here.
  return handlers[exercise.type] as unknown as ExerciseHandler<
    Exercise,
    Answer
  >;
}
