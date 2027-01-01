/**
 * Languages that Ippo itself can be shown in, as full locale codes, so that
 * variants such as pt-PT and pt-BR can have separate texts.
 */
export const locales = ['en', 'pt-PT'] as const;
export type Locale = (typeof locales)[number];

/** Every text exists in this language. Others fall back to it. */
export const baseLocale = 'en';
export type TranslatedLocale = Exclude<Locale, typeof baseLocale>;

/** Each language in its own words, so that its speakers can find it. */
export const localeNames: Record<Locale, string> = {
  en: 'English',
  'pt-PT': 'Português (Portugal)',
};

export function isTranslatedLocale(code: string): code is TranslatedLocale {
  return code !== baseLocale && locales.some((locale) => locale === code);
}

/**
 * The best language for someone's preferences, most wanted first. Another
 * variant of the same language is better than one they may not know.
 */
export function matchLocale(wanted: readonly string[]): Locale {
  const primary = (code: string) => code.toLowerCase().split('-')[0];
  for (const code of wanted) {
    const match =
      locales.find((locale) => locale.toLowerCase() === code.toLowerCase()) ??
      locales.find((locale) => primary(locale) === primary(code));
    if (match) return match;
  }
  return baseLocale;
}
