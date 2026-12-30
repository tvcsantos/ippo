import styles from './Stones.module.css';

interface StonesProps {
  done: number;
  total: number;
  label: string;
}

/** Progress as a row of stepping stones. */
export function Stones({ done, total, label }: StonesProps) {
  return (
    <div
      className={styles.stones}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={done}
      aria-valuetext={`${done} of ${total}`}
    >
      {Array.from({ length: total }, (_, index) => (
        <span
          key={index}
          data-state={
            index < done ? 'done' : index === done ? 'current' : 'ahead'
          }
        />
      ))}
    </div>
  );
}
