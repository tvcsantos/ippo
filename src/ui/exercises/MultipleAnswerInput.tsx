import type { MultipleAnswer } from '../../domain/content/schema.ts';
import { MultiChoiceGroup } from '../ChoiceGroup.tsx';
import { CodeBlock } from '../CodeBlock.tsx';
import { RichText } from '../RichText.tsx';
import { useMessages } from '../../app/language.ts';
import type { ExerciseInputProps } from './ExerciseInput.tsx';

export function MultipleAnswerInput({
  exercise,
  answer,
  verdict,
  ...props
}: ExerciseInputProps<MultipleAnswer, string[]>) {
  const { exercise: texts } = useMessages();
  return (
    <>
      {exercise.snippet && <CodeBlock code={exercise.snippet.code} />}
      <MultiChoiceGroup
        {...props}
        legend={texts.chooseAll}
        name="answer"
        value={answer}
        // Part of a wrong answer may be right, so only success is marked.
        verdict={verdict === 'correct' ? verdict : undefined}
        options={exercise.options.map(({ id, text }) => ({
          id,
          label: <RichText text={text} inline />,
        }))}
      />
    </>
  );
}
