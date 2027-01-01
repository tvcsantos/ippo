import {
  baseLocale,
  type Locale,
  type TranslatedLocale,
} from '../domain/content/locales.ts';
import { en, type Messages } from './en.ts';

export type { Messages };

interface Translation {
  messages: Messages;
  /** Where the texts were downloaded from. Missing for English. */
  url?: string;
}

const translations: Record<TranslatedLocale, () => Promise<Translation>> = {
  'pt-PT': () => import('./pt-PT.ts'),
};

/** English is part of the app, so it's always available. */
export async function loadMessages(locale: Locale): Promise<Translation> {
  return locale === baseLocale ? { messages: en } : translations[locale]();
}
