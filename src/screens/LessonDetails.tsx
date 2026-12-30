import { useProgressStore } from '../app/progressContext.ts';
import { startSession } from '../app/sessions.ts';
import { openRoute } from '../app/useHashRoute.ts';
import type { Course } from '../domain/content/schema.ts';
import type { LessonState } from '../domain/learning/path.ts';
import type { LearnerContext } from '../domain/learning/resolve.ts';
import { Button } from '../ui/Button.tsx';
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
  return (
    <>
      <p>{lesson.summary}</p>
      <p className={styles.meta}>
        About {lesson.minutes} minutes
        {lesson.review === 'unreviewed' &&
          ' · Not yet reviewed by the community'}
      </p>
      {missing.length > 0 && !completed && (
        <p className={styles.meta}>
          Easier after: {missing.map(({ name }) => name).join(', ')}. You can
          still start it now.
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
        {session
          ? 'Continue lesson'
          : completed
            ? 'Practise again'
            : 'Start lesson'}
      </Button>
    </>
  );
}
