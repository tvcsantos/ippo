import {
  baseLocale,
  type Locale,
  type TranslatedLocale,
} from '../domain/content/locales.ts';
import { en, type Messages } from './en.ts';

export type { Messages };

const translations: Record<
  TranslatedLocale,
  () => Promise<{ messages: Messages }>
> = {
  'pt-PT': () => import('./pt-PT.ts'),
};

/** English is part of the app, so it's always available. */
export async function loadMessages(locale: Locale): Promise<Messages> {
  if (locale === baseLocale) return en;
  return (await translations[locale]()).messages;
}
