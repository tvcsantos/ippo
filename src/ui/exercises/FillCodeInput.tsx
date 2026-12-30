import type { FillCode } from '../../domain/content/schema.ts';
import { CodeBlock } from '../CodeBlock.tsx';
import type { ExerciseInputProps } from './ExerciseInput.tsx';
import styles from './inputs.module.css';

export function FillCodeInput({
  exercise,
  answer,
  onChange,
  disabled,
  verdict,
}: ExerciseInputProps<FillCode, Record<string, string>>) {
  return (
    <CodeBlock
      code={exercise.snippet.code}
      renderBlank={(id) => (
        <input
          className={styles.blank}
          aria-label={exercise.blanks[id]?.label}
          value={answer[id] ?? ''}
          size={Math.max(10, (answer[id] ?? '').length + 1)}
          disabled={disabled}
          data-verdict={verdict}
          autoCapitalize="none"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          onChange={(event) => {
            onChange({ ...answer, [id]: event.target.value });
          }}
        />
      )}
    />
  );
}
