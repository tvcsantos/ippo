import type { TrueFalse } from '../../domain/content/schema.ts';
import { ChoiceGroup } from '../ChoiceGroup.tsx';
import { CodeBlock } from '../CodeBlock.tsx';
import type { ExerciseInputProps } from './ExerciseInput.tsx';

export function TrueFalseInput({
  exercise,
  answer,
  onChange,
  ...props
}: ExerciseInputProps<TrueFalse, boolean | null>) {
  return (
    <>
      {exercise.snippet && <CodeBlock code={exercise.snippet.code} />}
      <ChoiceGroup
        {...props}
        legend="True or false?"
        hideLegend
        name="answer"
        value={answer === null ? null : String(answer)}
        onChange={(value) => {
          onChange(value === 'true');
        }}
        options={[
          { id: 'true', label: 'True' },
          { id: 'false', label: 'False' },
        ]}
      />
    </>
  );
}
