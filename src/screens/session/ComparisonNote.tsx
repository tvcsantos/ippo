import { languageName } from '../../domain/content/languages.ts';
import type { Comparison } from '../../domain/content/schema.ts';
import { CodeBlock } from '../../ui/CodeBlock.tsx';
import { RichText } from '../../ui/RichText.tsx';
import styles from './steps.module.css';

interface ComparisonNoteProps {
  comparison: Comparison;
  language: string;
}

export function ComparisonNote({ comparison, language }: ComparisonNoteProps) {
  const name = languageName(language);
  return (
    <aside className={styles.comparison} aria-label={`Compared with ${name}`}>
      <h2>Compared with {name}</h2>
      <RichText text={comparison.body} />
      {comparison.code && (
        <CodeBlock code={comparison.code} language={language} name={name} />
      )}
    </aside>
  );
}
