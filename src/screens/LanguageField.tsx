import { useLanguage } from '../app/language.ts';
import { useProgress, useProgressStore } from '../app/progressContext.ts';
import { baseLocale, localeNames, locales } from '../domain/content/locales.ts';
import { SelectField } from '../ui/SelectField.tsx';

/** Chooses the language of the app and lessons. */
export function LanguageField() {
  const store = useProgressStore();
  const { preferences } = useProgress();
  const { locale, messages } = useLanguage();
  return (
    <SelectField
      label={messages.language.label}
      // Changes at once, even while the new language is still loading.
      value={preferences.locale ?? locale}
      onChange={(next) => {
        const chosen = locales.find((other) => other === next);
        if (chosen) void store.updatePreferences({ locale: chosen });
      }}
      options={locales.map((id) => ({ id, label: localeNames[id] }))}
      note={locale !== baseLocale && messages.language.note}
    />
  );
}
