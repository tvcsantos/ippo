import { useEffect, useRef, type ReactNode } from 'react';
import styles from './StepHeading.module.css';

/** Heading that takes focus, so keyboard and screen reader users follow along. */
export function StepHeading({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);
  return (
    <h1 ref={ref} tabIndex={-1} className={styles.heading}>
      {children}
    </h1>
  );
}
