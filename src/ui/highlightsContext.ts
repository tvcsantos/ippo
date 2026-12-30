import { createContext, useContext } from 'react';
import type { CodeLine, Highlights } from '../domain/content/highlight.ts';

export const HighlightsContext = createContext<{
  language: string;
  code: Highlights;
}>({ language: '', code: {} });

/** Highlighted lines, or plain ones if the code was not prepared. */
export function useHighlighted(code: string, language?: string): CodeLine[] {
  const context = useContext(HighlightsContext);
  return (
    context.code[language ?? context.language]?.[code] ??
    code.split('\n').map((text) => [{ text }])
  );
}
