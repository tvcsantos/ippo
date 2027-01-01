import { useId } from 'react';
import type { PredictOutput } from '../../domain/content/schema.ts';
import { CodeBlock } from '../CodeBlock.tsx';
import { useMessages } from '../../app/language.ts';
import type { ExerciseInputProps } from './ExerciseInput.tsx';
import styles from './inputs.module.css';

export function PredictOutputInput({
  exercise,
  answer,
  onChange,
  disabled,
  verdict,
}: ExerciseInputProps<PredictOutput, string>) {
  const { exercise: texts } = useMessages();
  const id = useId();
  const lines = exercise.snippet.expect.output.trim().split('\n').length;
  const props = {
    id,
    className: styles.output,
    value: answer,
    disabled,
    'data-verdict': verdict,
    autoCapitalize: 'none',
    autoComplete: 'off',
    autoCorrect: 'off',
    spellCheck: false,
  };
  return (
    <>
      <CodeBlock code={exercise.snippet.code} />
      <div className={styles.field}>
        <label htmlFor={id}>{texts.output}</label>
        {lines === 1 ? (
          <input
            {...props}
            onChange={(event) => {
              onChange(event.target.value);
            }}
          />
        ) : (
          <textarea
            {...props}
            rows={lines}
            onChange={(event) => {
              onChange(event.target.value);
            }}
          />
        )}
      </div>
    </>
  );
}
