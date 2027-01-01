import { useId, type ReactNode } from 'react';
import type { Locale } from '../domain/content/locales.ts';
import { useContentLang } from './ContentText.tsx';
import styles from './Section.module.css';

interface SectionProps {
  title: string;
  note?: ReactNode;
  children?: ReactNode;
  /** The language of the title and note, if they come from a course. */
  lang?: Locale;
}

/** A titled part of a screen. */
export function Section({ title, note, children, lang }: SectionProps) {
  const id = useId();
  const contentLang = useContentLang(lang);
  return (
    <section className={styles.section} aria-labelledby={id}>
      <h2 id={id} lang={contentLang}>
        {title}
      </h2>
      {note && (
        <p className={styles.note} lang={contentLang}>
          {note}
        </p>
      )}
      {children}
    </section>
  );
}
