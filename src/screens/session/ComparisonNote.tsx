import { useMessages } from '../../app/language.ts';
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
  const { exercise } = useMessages();
  return (
    <aside
      className={styles.comparison}
      aria-label={exercise.comparedWith(name)}
    >
      <h2>{exercise.comparedWith(name)}</h2>
      <RichText text={comparison.body} />
      {comparison.code && (
        <CodeBlock
          code={comparison.code}
          language={language}
          label={exercise.codeIn(name)}
        />
      )}
    </aside>
  );
}
