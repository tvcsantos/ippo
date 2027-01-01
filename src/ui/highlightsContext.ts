import { createContext, useContext, useMemo } from 'react';
import {
  highlightKey,
  unpackLines,
  type CodeLine,
  type Highlights,
} from '../domain/content/highlight.ts';

export const HighlightsContext = createContext<{
  language: string;
  code: Highlights;
}>({ language: '', code: {} });

/** Highlighted lines, or plain ones if the code was not prepared. */
export function useHighlighted(code: string, language?: string): CodeLine[] {
  const context = useContext(HighlightsContext);
  const colors = context.code[language ?? context.language];
  return useMemo(
    () => unpackLines(code, colors?.[highlightKey(code)]),
    [code, colors],
  );
}
