import { useEffect } from 'react';
import type { Preferences } from '../domain/progress/preferences.ts';

/** Matches --ground in tokens.css, for the browser's own bars. */
const ground = { light: '#f2f4f5', dark: '#12161c' };

/** Applies the learner's appearance settings to the whole page. */
export function useAppearance({ theme, motion, text }: Preferences) {
  useEffect(() => {
    Object.assign(document.documentElement.dataset, { theme, motion, text });
    for (const scheme of ['light', 'dark'] as const) {
      document
        .querySelector(`meta[name="theme-color"][media*="${scheme}"]`)
        ?.setAttribute('content', ground[theme === 'system' ? scheme : theme]);
    }
  }, [theme, motion, text]);
}
