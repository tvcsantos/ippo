import type { ReactNode } from 'react';
import styles from './ChoiceGroup.module.css';
import { VisuallyHidden } from './VisuallyHidden.tsx';

type Id = string | number;

interface SharedProps<T extends Id> {
  legend: string;
  hideLegend?: boolean;
  name: string;
  options: { id: T; label: ReactNode; description?: ReactNode }[];
  inline?: boolean;
  note?: string;
  disabled?: boolean;
  /** Marks the selected options. */
  verdict?: 'correct' | 'wrong' | undefined;
}

interface ChoiceGroupProps<T extends Id> extends SharedProps<T> {
  value: T | null;
  onChange: (value: T) => void;
}

/** Choose exactly one option. */
export function ChoiceGroup<T extends Id>({
  value,
  onChange,
  ...props
}: ChoiceGroupProps<T>) {
  return (
    <Options
      {...props}
      type="radio"
      isSelected={(id) => id === value}
      onToggle={onChange}
    />
  );
}

interface MultiChoiceGroupProps<T extends Id> extends SharedProps<T> {
  value: T[];
  onChange: (value: T[]) => void;
}

/** Choose any number of options. */
export function MultiChoiceGroup<T extends Id>({
  value,
  onChange,
  ...props
}: MultiChoiceGroupProps<T>) {
  return (
    <Options
      {...props}
      type="checkbox"
      isSelected={(id) => value.includes(id)}
      onToggle={(id) => {
        onChange(
          value.includes(id)
            ? value.filter((other) => other !== id)
            : [...value, id],
        );
      }}
    />
  );
}

interface OptionsProps<T extends Id> extends SharedProps<T> {
  type: 'radio' | 'checkbox';
  isSelected: (id: T) => boolean;
  onToggle: (id: T) => void;
}

function Options<T extends Id>({
  legend,
  hideLegend = false,
  name,
  options,
  inline = false,
  note,
  disabled = false,
  verdict,
  type,
  isSelected,
  onToggle,
}: OptionsProps<T>) {
  return (
    <fieldset className={styles.group} disabled={disabled}>
      <legend className={hideLegend ? styles.bare : undefined}>
        {hideLegend ? <VisuallyHidden>{legend}</VisuallyHidden> : legend}
      </legend>
      <div className={inline ? styles.inline : styles.options}>
        {options.map((option) => (
          <label
            key={option.id}
            className={styles.option}
            data-verdict={isSelected(option.id) ? verdict : undefined}
          >
            <input
              type={type}
              name={name}
              checked={isSelected(option.id)}
              onChange={() => {
                onToggle(option.id);
              }}
            />
            <span>
              <span className={styles.label}>{option.label}</span>
              {option.description && (
                <span className={styles.description}>{option.description}</span>
              )}
            </span>
          </label>
        ))}
      </div>
      {note && <p className={styles.note}>{note}</p>}
    </fieldset>
  );
}
