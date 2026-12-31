import type { FillText } from '../../domain/content/schema.ts';
import { blankParts } from '../../domain/exercises/blanks.ts';
import { isNumber } from '../../domain/exercises/normalise.ts';
import { RichText } from '../RichText.tsx';
import type { ExerciseInputProps } from './ExerciseInput.tsx';
import styles from './inputs.module.css';

export function FillTextInput({
  exercise,
  answer,
  onChange,
  disabled,
  verdict,
}: ExerciseInputProps<FillText, Record<string, string>>) {
  return (
    <p className={styles.sentence}>
      {blankParts(exercise.text).map((part, index) => {
        if (index % 2 === 0) return <RichText key={index} text={part} inline />;
        const { label, accept = [] } = exercise.blanks[part] ?? {};
        const value = answer[part] ?? '';
        // A phone's number pad has no minus sign.
        const numeric = accept.every((a) => isNumber(a) && !a.startsWith('-'));
        return (
          <input
            key={index}
            className={styles.blank}
            aria-label={label}
            value={value}
            size={Math.max(numeric ? 5 : 11, value.length + 1)}
            inputMode={numeric ? 'decimal' : 'text'}
            disabled={disabled}
            data-verdict={verdict}
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            onChange={(event) => {
              onChange({ ...answer, [part]: event.target.value });
            }}
          />
        );
      })}
    </p>
  );
}
