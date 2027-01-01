import { useEffect, useState, type ReactNode } from 'react';
import { localeNames, type Locale } from '../domain/content/locales.ts';
import { Button } from '../ui/Button.tsx';
import { Notice } from '../ui/Notice.tsx';
import {
  browserLocale,
  LanguageContext,
  loadLanguage,
  type Language,
} from './language.ts';
import { keepTranslation } from './offline.ts';
import { useProgress } from './progressContext.ts';

interface LanguageProviderProps {
  initial: Language;
  children: ReactNode;
}

/** Shows the app in the chosen language, as soon as that has loaded. */
export function LanguageProvider({ initial, children }: LanguageProviderProps) {
  const { preferences } = useProgress();
  const [language, setLanguage] = useState(initial);
  const [failed, setFailed] = useState<Locale>();
  const wanted = preferences.locale ?? browserLocale();
  const waiting = wanted !== language.locale;

  useEffect(() => {
    if (!waiting) return;
    let current = true;
    loadLanguage(wanted).then(
      (loaded) => {
        if (current) setLanguage(loaded);
      },
      (error: unknown) => {
        console.warn(error);
        if (current) setFailed(wanted);
      },
    );
    return () => {
      current = false;
    };
  }, [wanted, waiting]);

  useEffect(() => {
    document.documentElement.lang = language.locale;
  }, [language]);
  useEffect(() => {
    if (!waiting) keepTranslation(language.files).catch(console.warn);
  }, [waiting, language]);

  const { errors } = language.messages;
  return (
    <LanguageContext value={language}>
      {waiting && failed === wanted && (
        <Notice>
          {errors.language(localeNames[wanted])}{' '}
          {/* Browsers can remember a failed download until the page reloads. */}
          <Button
            variant="quiet"
            onClick={() => {
              window.location.reload();
            }}
          >
            {errors.reload}
          </Button>
        </Notice>
      )}
      {children}
    </LanguageContext>
  );
}
