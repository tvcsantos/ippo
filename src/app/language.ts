import { createContext, useContext } from 'react';
import { catalogues } from 'virtual:content';
import {
  baseLocale,
  matchLocale,
  type Locale,
} from '../domain/content/locales.ts';
import type { CourseSummary } from '../domain/content/schema.ts';
import { en } from '../messages/en.ts';
import { loadMessages, type Messages } from '../messages/index.ts';

/** What the app needs in the learner's language before any course. */
export interface Language {
  locale: Locale;
  messages: Messages;
  catalogue: CourseSummary[];
}

export async function loadLanguage(locale: Locale): Promise<Language> {
  const [messages, { catalogue }] = await Promise.all([
    loadMessages(locale),
    catalogues[locale](),
  ]);
  return { locale, messages, catalogue };
}

/** The language of the browser, until the learner chooses one. */
export function browserLocale(): Locale {
  return matchLocale(navigator.languages);
}

export const LanguageContext = createContext<Language>({
  locale: baseLocale,
  messages: en,
  catalogue: [],
});

export function useLanguage(): Language {
  return useContext(LanguageContext);
}

export function useMessages(): Messages {
  return useLanguage().messages;
}

/** Every course in the learner's language, without its lessons. */
export function useCatalogue() {
  const { catalogue } = useLanguage();
  return {
    catalogue,
    findSummary: (id: string) => catalogue.find((course) => course.id === id),
  };
}
