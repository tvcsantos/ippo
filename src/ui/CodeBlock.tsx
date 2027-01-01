import { Fragment, type ReactNode } from 'react';
import { useMessages } from '../app/language.ts';
import { useHighlighted } from './highlightsContext.ts';
import styles from './CodeBlock.module.css';

interface CodeLinesProps {
  code: string;
  /** Defaults to the language of the course. */
  language?: string | undefined;
  renderBlank?: ((id: string) => ReactNode) | undefined;
}

interface CodeBlockProps extends CodeLinesProps {
  /** Names the code for screen readers. */
  label?: string;
}

export function CodeBlock({ label, ...props }: CodeBlockProps) {
  const { exercise } = useMessages();
  return (
    // Focusable so that long lines can be scrolled with the keyboard.
    <div
      className={styles.block}
      role="region"
      aria-label={label ?? exercise.code}
      tabIndex={0}
    >
      <pre>
        <CodeLines {...props} />
      </pre>
    </div>
  );
}

/** Highlighted code without a frame. Place it inside a pre element. */
export function CodeLines({ code, language, renderBlank }: CodeLinesProps) {
  const lines = useHighlighted(code, language);
  return (
    <code className={styles.lines}>
      {lines.map((line, lineIndex) => (
        <Fragment key={lineIndex}>
          {lineIndex > 0 && '\n'}
          {line.map((token, index) =>
            'blank' in token ? (
              <Fragment key={index}>{renderBlank?.(token.blank)}</Fragment>
            ) : (
              <span key={index} style={{ color: `var(--code-${token.color})` }}>
                {token.text}
              </span>
            ),
          )}
        </Fragment>
      ))}
    </code>
  );
}
