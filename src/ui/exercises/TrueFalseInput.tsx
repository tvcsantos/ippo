import type { TrueFalse } from '../../domain/content/schema.ts';
import { ChoiceGroup } from '../ChoiceGroup.tsx';
import { CodeBlock } from '../CodeBlock.tsx';
import { useMessages } from '../../app/language.ts';
import type { ExerciseInputProps } from './ExerciseInput.tsx';

export function TrueFalseInput({
  exercise,
  answer,
  onChange,
  ...props
}: ExerciseInputProps<TrueFalse, boolean | null>) {
  const { exercise: texts } = useMessages();
  return (
    <>
      {exercise.snippet && <CodeBlock code={exercise.snippet.code} />}
      <ChoiceGroup
        {...props}
        legend={texts.trueOrFalse}
        hideLegend
        name="answer"
        value={answer === null ? null : String(answer)}
        onChange={(value) => {
          onChange(value === 'true');
        }}
        options={[
          { id: 'true', label: texts.true },
          { id: 'false', label: texts.false },
        ]}
      />
    </>
  );
}
