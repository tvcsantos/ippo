import { useState } from 'react';
import { courses, findCourse } from '../app/content.ts';
import { ChoiceGroup } from '../ui/ChoiceGroup.tsx';
import { Koishi } from '../ui/Koishi.tsx';
import { Page } from '../ui/Page.tsx';
import { EnrolForm } from './EnrolForm.tsx';
import styles from './OnboardingScreen.module.css';
import { ImportBackup } from './settings/ImportBackup.tsx';

export function OnboardingScreen() {
  const [language, setLanguage] = useState(courses[0]?.id ?? '');
  const course = findCourse(language);
  if (!course) return null;

  return (
    <Page>
      <header className={styles.header}>
        <Koishi />
        <h1>
          Ippo <span lang="ja">一歩</span>
        </h1>
        <p>
          Learn {courses.length === 1 ? course.name : 'a programming language'}{' '}
          one small step at a time. It’s free, needs no account, and your
          progress stays on this device.
        </p>
      </header>
      {courses.length > 1 && (
        <div className={styles.language}>
          <ChoiceGroup
            legend="What do you want to learn?"
            name="language"
            value={language}
            onChange={setLanguage}
            options={courses.map(({ id, name, summary }) => ({
              id,
              label: name,
              description: summary,
            }))}
          />
        </div>
      )}
      <EnrolForm key={course.id} course={course} firstVisit />
      <details className={styles.restore}>
        <summary>Used Ippo before?</summary>
        <ImportBackup />
      </details>
    </Page>
  );
}
