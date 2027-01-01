import { createContext, useContext, type ReactNode } from 'react';
import { useLanguage } from '../app/language.ts';
import type { Locale } from '../domain/content/locales.ts';

/** The language of the lesson around a text. */
export const ContentLocaleContext = createContext<Locale | undefined>(
  undefined,
);

/**
 * The lang attribute for a text, if it isn't in the language of the app.
 * Screen readers need it to pronounce lessons that aren't translated yet.
 */
export function useContentLang(locale?: Locale): Locale | undefined {
  const { locale: app } = useLanguage();
  const around = useContext(ContentLocaleContext);
  const content = locale ?? around;
  return content === app ? undefined : content;
}

interface ContentTextProps {
  /** Defaults to the language of the lesson around it. */
  locale?: Locale;
  children: ReactNode;
}

/** Plain text that comes from a course. */
export function ContentText({ locale, children }: ContentTextProps) {
  const lang = useContentLang(locale);
  return lang ? <span lang={lang}>{children}</span> : children;
}
