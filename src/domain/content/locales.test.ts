import { expect, it } from 'vitest';
import { matchLocale } from './locales.ts';

it.each([
  [['pt-PT'], 'pt-PT'],
  [['pt-pt'], 'pt-PT'],
  // Until Ippo has Brazilian Portuguese.
  [['pt-BR', 'en-US'], 'pt-PT'],
  [['en-GB', 'pt-PT'], 'en'],
  [['ja', 'pt'], 'pt-PT'],
  [['ja'], 'en'],
  [[], 'en'],
])('chooses a language for %j', (wanted, locale) => {
  expect(matchLocale(wanted)).toBe(locale);
});
