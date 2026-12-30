import { courses } from '../app/content.ts';
import { useProgress, useProgressStore } from '../app/progressContext.ts';
import { openHome, openRoute } from '../app/useHashRoute.ts';
import { allLessons } from '../domain/content/course.ts';
import { Button } from '../ui/Button.tsx';
import { Card } from '../ui/Card.tsx';
import { Page } from '../ui/Page.tsx';
import { StepHeading } from '../ui/StepHeading.tsx';
import styles from './LanguagesScreen.module.css';
import { repositoryUrl } from '../app/links.ts';

/** Every course with content. New course folders appear by themselves. */
export function LanguagesScreen() {
  const store = useProgressStore();
  const { preferences } = useProgress();
  return (
    <Page>
      <div className={styles.list}>
        <StepHeading>Languages</StepHeading>
        {courses.map((course) => {
          const lessons = allLessons(course).length;
          const settings = preferences.languages[course.id];
          const current = course.id === preferences.currentLanguage;
          return (
            <Card key={course.id}>
              <h2>{course.name}</h2>
              <p>{course.summary}</p>
              <p className={styles.soft}>
                {lessons === 1 ? '1 lesson' : `${lessons} lessons`}
                {current && ' · Learning now'}
              </p>
              <Button
                variant={current ? 'secondary' : 'primary'}
                onClick={() => {
                  if (!settings) {
                    openRoute({ name: 'enrol', language: course.id });
                    return;
                  }
                  if (!current) {
                    void store.updatePreferences({
                      currentLanguage: course.id,
                    });
                  }
                  openHome();
                }}
              >
                {settings ? `Continue ${course.name}` : `Learn ${course.name}`}
              </Button>
            </Card>
          );
        })}
        <p className={styles.soft}>
          Missing a language?{' '}
          <a href={repositoryUrl}>Help write a course on GitHub.</a>
        </p>
      </div>
    </Page>
  );
}
