import { useProgressStore } from '../app/progressContext.ts';
import { useLanguage } from '../app/language.ts';
import { startSession } from '../app/sessions.ts';
import { openRoute } from '../app/useHashRoute.ts';
import { lessonLocale } from '../domain/content/course.ts';
import type { Course } from '../domain/content/schema.ts';
import type { LessonState } from '../domain/learning/path.ts';
import type { LearnerContext } from '../domain/learning/resolve.ts';
import { Button } from '../ui/Button.tsx';
import { ContentText } from '../ui/ContentText.tsx';
import styles from './LessonDetails.module.css';

interface LessonDetailsProps {
  course: Course;
  settings: LearnerContext;
  state: LessonState;
}

/** What a lesson covers, and the button that starts or resumes it. */
export function LessonDetails({ course, settings, state }: LessonDetailsProps) {
  const store = useProgressStore();
  const { lesson, session, completed, missing } = state;
  const { locale, messages } = useLanguage();
  const { lesson: texts, language } = messages;
  const written = lessonLocale(course, lesson.id);
  return (
    <>
      <p>
        <ContentText locale={written}>{lesson.summary}</ContentText>
      </p>
      <p className={styles.meta}>
        {texts.minutes(lesson.minutes)}
        {written !== locale && ` · ${language.lessonInEnglish}`}
        {lesson.review === 'unreviewed' && ` · ${texts.unreviewed}`}
      </p>
      {missing.length > 0 && !completed && (
        <p className={styles.meta}>
          {texts.easierAfter(missing.map(({ name }) => name).join(', '))}
        </p>
      )}
      <Button
        onClick={() => {
          if (session) openRoute({ name: 'session', id: session.id });
          else {
            startSession(store, course.id, settings, {
              kind: 'lesson',
              lessonId: lesson.id,
            });
          }
        }}
      >
        {session ? texts.continue : completed ? texts.again : texts.start}
      </Button>
    </>
  );
}
