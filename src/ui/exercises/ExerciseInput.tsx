import type { ComponentType } from 'react';
import type { Exercise, ExerciseType } from '../../domain/content/schema.ts';
import type {
  Answer,
  AnswerByType,
  ExerciseOf,
} from '../../domain/exercises/registry.ts';
import { FillCodeInput } from './FillCodeInput.tsx';
import { FillTextInput } from './FillTextInput.tsx';
import { MatchPairsInput } from './MatchPairsInput.tsx';
import { MultipleAnswerInput } from './MultipleAnswerInput.tsx';
import { MultipleChoiceInput } from './MultipleChoiceInput.tsx';
import { OrderItemsInput } from './OrderItemsInput.tsx';
import { PredictOutputInput } from './PredictOutputInput.tsx';
import { ReorderCodeInput } from './ReorderCodeInput.tsx';
import { TrueFalseInput } from './TrueFalseInput.tsx';

export interface ExerciseInputProps<E, A> {
  exercise: E;
  answer: A;
  onChange: (answer: A) => void;
  disabled: boolean;
  verdict: 'correct' | 'wrong' | undefined;
}

const inputs: {
  [T in ExerciseType]: ComponentType<
    ExerciseInputProps<ExerciseOf<T>, AnswerByType[T]>
  >;
} = {
  'multiple-choice': MultipleChoiceInput,
  'multiple-answer': MultipleAnswerInput,
  'true-false': TrueFalseInput,
  'fill-code': FillCodeInput,
  'predict-output': PredictOutputInput,
  'reorder-code': ReorderCodeInput,
  'match-pairs': MatchPairsInput,
  'fill-text': FillTextInput,
  'order-items': OrderItemsInput,
};

/** Shows the right controls for an exercise type. */
export function ExerciseInput(props: ExerciseInputProps<Exercise, Answer>) {
  // The type field guarantees the match, which TypeScript cannot express here.
  const Input = inputs[props.exercise.type] as unknown as ComponentType<
    ExerciseInputProps<Exercise, Answer>
  >;
  return <Input {...props} />;
}
