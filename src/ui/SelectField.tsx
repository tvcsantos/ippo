import { useId, type ReactNode } from 'react';
import styles from './SelectField.module.css';

interface SelectFieldProps {
  label: string;
  value: string;
  options: { id: string; label: string }[];
  onChange: (value: string) => void;
  note?: ReactNode;
}

export function SelectField({
  label,
  value,
  options,
  onChange,
  note,
}: SelectFieldProps) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <select
        id={id}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      >
        {options.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
      {note && <p>{note}</p>}
    </div>
  );
}
