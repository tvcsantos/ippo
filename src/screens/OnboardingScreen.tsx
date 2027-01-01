import { useState } from 'react';
import { useCatalogue, useLanguage } from '../app/language.ts';
import { courseLocale } from '../domain/content/course.ts';
import { ChoiceGroup } from '../ui/ChoiceGroup.tsx';
import { ContentText } from '../ui/ContentText.tsx';
import { Koishi } from '../ui/Koishi.tsx';
import { Page } from '../ui/Page.tsx';
import { EnrolForm } from './EnrolForm.tsx';
import { LanguageField } from './LanguageField.tsx';
import styles from './OnboardingScreen.module.css';
import { untranslatedNote } from './untranslated.ts';
import { ImportBackup } from './settings/ImportBackup.tsx';

export function OnboardingScreen() {
  const { catalogue, findSummary } = useCatalogue();
  const { locale, messages } = useLanguage();
  const { onboarding } = messages;
  const [courseId, setCourseId] = useState(catalogue[0]?.id ?? '');
  const course = findSummary(courseId);
  if (!course) return null;

  return (
    <Page>
      <header className={styles.header}>
        <Koishi />
        <h1>Ippo</h1>
        <p>
          {onboarding.introduction(
            catalogue.length === 1 ? course.name : undefined,
          )}
        </p>
      </header>
      <div className={styles.course}>
        <LanguageField />
      </div>
      {catalogue.length > 1 && (
        <div className={styles.course}>
          <ChoiceGroup
            legend={onboarding.course}
            name="course"
            value={courseId}
            onChange={setCourseId}
            options={catalogue.map((option) => ({
              id: option.id,
              label: option.name,
              description: (
                <>
                  <ContentText locale={courseLocale(option)}>
                    {option.summary}
                  </ContentText>{' '}
                  {untranslatedNote(option, locale, messages)}
                </>
              ),
            }))}
          />
        </div>
      )}
      <EnrolForm key={course.id} course={course} firstVisit />
      <details className={styles.restore}>
        <summary>{onboarding.restore}</summary>
        <ImportBackup />
      </details>
    </Page>
  );
}
