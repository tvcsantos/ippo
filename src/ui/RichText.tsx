import type { ReactNode } from 'react';
import styles from './RichText.module.css';

interface RichTextProps {
  text: string;
  /** Leaves out paragraphs, for headings and labels. */
  inline?: boolean;
}

/** Course text with paragraphs, `code` and **bold**. */
export function RichText({ text, inline = false }: RichTextProps) {
  if (inline) return formatInline(text);
  return (
    <div className={styles.text}>
      {text
        .trim()
        .split(/\n\s*\n/)
        .map((paragraph, index) => (
          <p key={index}>{formatInline(paragraph)}</p>
        ))}
    </div>
  );
}

function formatInline(text: string): ReactNode[] {
  return text.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, index) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={index} className={styles.code}>
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={index}>{part.slice(2, -2)}</strong>;
    }
    return part;
  });
}
