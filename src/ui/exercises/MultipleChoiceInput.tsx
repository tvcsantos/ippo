import type { MultipleChoice } from '../../domain/content/schema.ts';
import { ChoiceGroup } from '../ChoiceGroup.tsx';
import { CodeBlock } from '../CodeBlock.tsx';
import { RichText } from '../RichText.tsx';
import type { ExerciseInputProps } from './ExerciseInput.tsx';

export function MultipleChoiceInput({
  exercise,
  answer,
  ...props
}: ExerciseInputProps<MultipleChoice, string | null>) {
  return (
    <>
      {exercise.snippet && <CodeBlock code={exercise.snippet.code} />}
      <ChoiceGroup
        {...props}
        legend="Choose one answer"
        hideLegend
        name="answer"
        value={answer}
        options={exercise.options.map(({ id, text }) => ({
          id,
          label: <RichText text={text} inline />,
        }))}
      />
    </>
  );
}
