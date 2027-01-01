import { useCourses, useLanguage } from '../app/language.ts';
import { useProgress, useProgressStore } from '../app/progressContext.ts';
import { openHome, openRoute } from '../app/useHashRoute.ts';
import { allLessons, courseLocale } from '../domain/content/course.ts';
import { Button } from '../ui/Button.tsx';
import { Card } from '../ui/Card.tsx';
import { ContentText } from '../ui/ContentText.tsx';
import { Page } from '../ui/Page.tsx';
import { StepHeading } from '../ui/StepHeading.tsx';
import styles from './CoursesScreen.module.css';
import { repositoryUrl } from '../app/links.ts';
import { untranslatedNote } from './untranslated.ts';

/** Every course with content. New course folders appear by themselves. */
export function CoursesScreen() {
  const store = useProgressStore();
  const { preferences } = useProgress();
  const { courses } = useCourses();
  const { locale, messages } = useLanguage();
  const { courses: texts } = messages;
  return (
    <Page>
      <div className={styles.list}>
        <StepHeading>{messages.titles.courses}</StepHeading>
        {courses.map((course) => {
          const lessons = allLessons(course).length;
          const untranslated = untranslatedNote(course, locale, messages);
          const settings = preferences.languages[course.id];
          const current = course.id === preferences.currentLanguage;
          return (
            <Card key={course.id}>
              <h2>{course.name}</h2>
              <p>
                <ContentText locale={courseLocale(course)}>
                  {course.summary}
                </ContentText>
              </p>
              <p className={styles.soft}>
                {texts.lessons(lessons)}
                {current && ` · ${texts.current}`}
              </p>
              {untranslated && <p className={styles.soft}>{untranslated}</p>}
              <Button
                variant={current ? 'secondary' : 'primary'}
                onClick={() => {
                  if (!settings) {
                    openRoute({ name: 'enrol', course: course.id });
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
                {settings
                  ? texts.continue(course.name)
                  : texts.learn(course.name)}
              </Button>
            </Card>
          );
        })}
        <p className={styles.soft}>
          {texts.missing}
          <a href={repositoryUrl}>{texts.help}</a>
        </p>
      </div>
    </Page>
  );
}
