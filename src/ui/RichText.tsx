import type { ReactNode } from 'react';
import { ContentText, useContentLang } from './ContentText.tsx';
import styles from './RichText.module.css';
import { textBlocks } from './textBlocks.ts';

interface RichTextProps {
  text: string;
  /** Leaves out paragraphs, for headings and labels. */
  inline?: boolean;
}

/** Course text with paragraphs, lists, `code` and **bold**, also together. */
export function RichText({ text, inline = false }: RichTextProps) {
  const lang = useContentLang();
  if (inline) return <ContentText>{formatInline(text)}</ContentText>;
  return (
    <div className={styles.text} lang={lang}>
      {textBlocks(text).map((block, index) =>
        typeof block === 'string' ? (
          <p key={index}>{formatInline(block)}</p>
        ) : (
          <ul key={index} className={styles.list}>
            {block.map((item, itemIndex) => (
              <li key={itemIndex}>{formatInline(item)}</li>
            ))}
          </ul>
        ),
      )}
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
      return <strong key={index}>{formatInline(part.slice(2, -2))}</strong>;
    }
    return part;
  });
}
